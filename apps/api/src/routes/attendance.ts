import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Get attendance for a class on a specific date
router.get('/session', requireAuth, requirePermission('attendance.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const classId = req.query.classId as string;
    const sectionId = req.query.sectionId as string;
    const date = (req.query.date as string) || new Date().toISOString().split('T')[0];

    if (!classId || !sectionId) {
      res.status(400).json({ success: false, error: 'classId and sectionId are required' });
      return;
    }

    // Check if session exists
    const sessRes = await query(`
      SELECT id, TO_CHAR(date, 'YYYY-MM-DD') as date, taken_by
      FROM attendance_sessions
      WHERE school_id = $1 AND class_id = $2 AND section_id = $3 AND date = $4
    `, [schoolId, classId, sectionId, date]);

    // Fetch all active students in class/section
    const studentsRes = await query(`
      SELECT s.id, s.admission_no, s.roll_no, s.first_name, s.last_name,
             ar.status, ar.remarks
      FROM students s
      LEFT JOIN attendance_records ar ON s.id = ar.student_id AND ar.session_id = $1
      WHERE s.class_id = $2 AND s.section_id = $3 AND s.status = 'ACTIVE'
      ORDER BY s.first_name ASC
    `, [sessRes.rows[0]?.id || null, classId, sectionId]);

    res.json({
      success: true,
      data: {
        session: sessRes.rows[0] || null,
        date,
        students: studentsRes.rows.map(r => ({
          studentId: r.id,
          admissionNo: r.admission_no,
          rollNo: r.roll_no,
          name: `${r.first_name} ${r.last_name}`,
          status: r.status || 'PRESENT', // default present
          remarks: r.remarks || ''
        }))
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Mark / Update attendance with atomic database transaction & duplicate prevention
const markAttendanceSchema = z.object({
  body: z.object({
    classId: z.string().uuid(),
    sectionId: z.string().uuid(),
    date: z.string(),
    records: z.array(z.object({
      studentId: z.string().uuid(),
      status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']),
      remarks: z.string().optional(),
    })),
  }),
});

router.post('/mark', requireAuth, requirePermission('attendance.mark'), validate(markAttendanceSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const userId = req.user?.id;
    const { classId, sectionId, date, records } = req.body;

    const result = await withTransaction(async (client) => {
      // 1. Upsert attendance session
      const sessionRes = await client.query(`
        INSERT INTO attendance_sessions (school_id, class_id, section_id, date, taken_by)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (class_id, section_id, date) 
        DO UPDATE SET taken_by = $5
        RETURNING id;
      `, [schoolId, classId, sectionId, date, userId]);

      const sessionId = sessionRes.rows[0].id;

      // 2. Upsert each student record
      for (const rec of records) {
        await client.query(`
          INSERT INTO attendance_records (session_id, student_id, status, remarks)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (session_id, student_id)
          DO UPDATE SET status = EXCLUDED.status, remarks = EXCLUDED.remarks;
        `, [sessionId, rec.studentId, rec.status, rec.remarks || null]);
      }

      // 3. Log audit event
      await client.query(`
        INSERT INTO audit_logs (school_id, user_id, action, entity, entity_id, details)
        VALUES ($1, $2, 'MARK_ATTENDANCE', 'attendance_session', $3, $4)
      `, [schoolId, userId, sessionId, JSON.stringify({ classId, sectionId, date, count: records.length })]);

      return { sessionId, markedCount: records.length };
    });

    res.json({ success: true, message: 'Attendance recorded successfully', data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
