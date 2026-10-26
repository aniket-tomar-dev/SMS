import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// List assessments
router.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const userRole = req.user?.role;
    const classId = req.query.classId as string;
    const sectionId = req.query.sectionId as string;

    const params: any[] = [schoolId];
    let whereClauses = ['a.school_id = $1'];

    // Non-admin/teachers can only see published assessments
    if (userRole === 'STUDENT' || userRole === 'PARENT') {
      whereClauses.push("a.status = 'PUBLISHED'");
    }
    if (classId) {
      params.push(classId);
      whereClauses.push(`a.class_id = $${params.length}`);
    }
    if (sectionId) {
      params.push(sectionId);
      whereClauses.push(`a.section_id = $${params.length}`);
    }

    const assessments = await query(`
      SELECT a.id, a.title, a.type, a.exam_date, a.duration_minutes, a.total_marks, a.passing_marks, a.status,
             c.name as class_name, sec.name as section_name, sub.name as subject_name,
             (SELECT COUNT(*) FROM student_results sr WHERE sr.assessment_id = a.id) as graded_count
      FROM assessments a
      JOIN classes c ON a.class_id = c.id
      JOIN sections sec ON a.section_id = sec.id
      JOIN subjects sub ON a.subject_id = sub.id
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY a.exam_date DESC
    `, params);

    res.json({ success: true, data: assessments.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create assessment
const createAssessmentSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    type: z.enum(['QUIZ', 'UNIT_TEST', 'MIDTERM', 'FINAL', 'PROJECT']),
    classId: z.string().uuid(),
    sectionId: z.string().uuid(),
    subjectId: z.string().uuid(),
    examDate: z.string(),
    durationMinutes: z.number().int().positive(),
    totalMarks: z.number().positive(),
    passingMarks: z.number().nonnegative(),
  }),
});

router.post('/', requireAuth, requirePermission('exam.manage'), validate(createAssessmentSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const { title, type, classId, sectionId, subjectId, examDate, durationMinutes, totalMarks, passingMarks } = req.body;

    if (passingMarks > totalMarks) {
      res.status(400).json({ success: false, error: 'Passing marks cannot exceed total marks' });
      return;
    }

    const result = await query(`
      INSERT INTO assessments (school_id, title, type, class_id, section_id, subject_id, exam_date, duration_minutes, total_marks, passing_marks, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'DRAFT')
      RETURNING *;
    `, [schoolId, title, type, classId, sectionId, subjectId, examDate, durationMinutes, totalMarks, passingMarks]);

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get marks sheet for an assessment
router.get('/:id/results', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schoolId = req.user?.schoolId;

    const examRes = await query(`
      SELECT a.*, c.name as class_name, sec.name as section_name, sub.name as subject_name
      FROM assessments a
      JOIN classes c ON a.class_id = c.id
      JOIN sections sec ON a.section_id = sec.id
      JOIN subjects sub ON a.subject_id = sub.id
      WHERE a.id = $1 AND a.school_id = $2
    `, [id, schoolId]);

    if (examRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Assessment not found' });
      return;
    }

    const exam = examRes.rows[0];

    // Get students in section with existing marks
    const studentsRes = await query(`
      SELECT s.id as student_id, s.admission_no, s.roll_no,
             CONCAT(s.first_name, ' ', s.last_name) as student_name,
             sr.id as result_id, sr.marks_obtained, sr.percentage, sr.grade, sr.is_passed, sr.remarks
      FROM students s
      LEFT JOIN student_results sr ON s.id = sr.student_id AND sr.assessment_id = $1
      WHERE s.class_id = $2 AND s.section_id = $3 AND s.status = 'ACTIVE'
      ORDER BY s.roll_no ASC, s.first_name ASC
    `, [id, exam.class_id, exam.section_id]);

    res.json({
      success: true,
      data: {
        assessment: exam,
        records: studentsRes.rows
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Save Marks & auto-calculate grade/percentage
const saveMarksSchema = z.object({
  body: z.object({
    marks: z.array(z.object({
      studentId: z.string().uuid(),
      marksObtained: z.number().min(0),
      remarks: z.string().optional(),
    })),
  }),
});

router.post('/:id/marks', requireAuth, requirePermission('exam.manage'), validate(saveMarksSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schoolId = req.user?.schoolId;
    const { marks } = req.body;

    const examRes = await query('SELECT total_marks, passing_marks FROM assessments WHERE id = $1 AND school_id = $2', [id, schoolId]);
    if (examRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Assessment not found' });
      return;
    }

    const totalMarks = parseFloat(examRes.rows[0].total_marks);
    const passingMarks = parseFloat(examRes.rows[0].passing_marks);

    // Fetch grading scale
    const scalesRes = await query('SELECT grade, min_percentage, max_percentage FROM grading_scales WHERE school_id = $1 ORDER BY min_percentage DESC', [schoolId]);
    const scales = scalesRes.rows;

    await withTransaction(async (client) => {
      for (const item of marks) {
        if (item.marksObtained > totalMarks) {
          throw new Error(`Marks obtained (${item.marksObtained}) cannot exceed total marks (${totalMarks})`);
        }

        const percentage = Math.round((item.marksObtained / totalMarks) * 10000) / 100;
        let grade = 'F';
        for (const s of scales) {
          if (percentage >= parseFloat(s.min_percentage)) {
            grade = s.grade;
            break;
          }
        }
        const isPassed = item.marksObtained >= passingMarks;

        await client.query(`
          INSERT INTO student_results (assessment_id, student_id, marks_obtained, percentage, grade, is_passed, remarks)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT (assessment_id, student_id)
          DO UPDATE SET 
            marks_obtained = EXCLUDED.marks_obtained,
            percentage = EXCLUDED.percentage,
            grade = EXCLUDED.grade,
            is_passed = EXCLUDED.is_passed,
            remarks = EXCLUDED.remarks;
        `, [id, item.studentId, item.marksObtained, percentage, grade, isPassed, item.remarks || null]);
      }
    });

    res.json({ success: true, message: 'Marks updated successfully' });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Publish assessment results
router.post('/:id/publish', requireAuth, requirePermission('exam.publish'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schoolId = req.user?.schoolId;

    await query(`
      UPDATE assessments
      SET status = 'PUBLISHED'
      WHERE id = $1 AND school_id = $2
    `, [id, schoolId]);

    res.json({ success: true, message: 'Results published successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Student Report Card
router.get('/report-card/:studentId', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    const schoolId = req.user?.schoolId;

    const studentRes = await query(`
      SELECT s.*, c.name as class_name, sec.name as section_name, sch.name as school_name,
             sch.address as school_address
      FROM students s
      JOIN classes c ON s.class_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      JOIN schools sch ON s.school_id = sch.id
      WHERE s.id = $1 AND s.school_id = $2
    `, [studentId, schoolId]);

    if (studentRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Student not found' });
      return;
    }

    const resultsRes = await query(`
      SELECT sr.*, a.title as exam_title, a.type as exam_type, a.total_marks, a.passing_marks,
             sub.name as subject_name, sub.code as subject_code
      FROM student_results sr
      JOIN assessments a ON sr.assessment_id = a.id
      JOIN subjects sub ON a.subject_id = sub.id
      WHERE sr.student_id = $1 AND a.status = 'PUBLISHED'
      ORDER BY sub.name ASC
    `, [studentId]);

    res.json({
      success: true,
      data: {
        student: studentRes.rows[0],
        results: resultsRes.rows
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
