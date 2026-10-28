import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../db';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// List homework
router.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const classId = req.query.classId as string;
    const sectionId = req.query.sectionId as string;

    const params: any[] = [schoolId];
    let whereClauses = ['hw.school_id = $1'];

    if (classId) {
      params.push(classId);
      whereClauses.push(`hw.class_id = $${params.length}`);
    }
    if (sectionId) {
      params.push(sectionId);
      whereClauses.push(`hw.section_id = $${params.length}`);
    }

    const homework = await query(`
      SELECT hw.id, hw.title, hw.description, TO_CHAR(hw.due_date, 'YYYY-MM-DD') as due_date,
             hw.attachment_url, hw.created_at,
             c.name as class_name, sec.name as section_name, sub.name as subject_name,
             CONCAT(u.first_name, ' ', u.last_name) as teacher_name
      FROM homeworks hw
      JOIN classes c ON hw.class_id = c.id
      JOIN sections sec ON hw.section_id = sec.id
      JOIN subjects sub ON hw.subject_id = sub.id
      JOIN teachers t ON hw.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY hw.due_date ASC
    `, params);

    res.json({ success: true, data: homework.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create homework
const createHwSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    description: z.string().min(5),
    classId: z.string().uuid(),
    sectionId: z.string().uuid(),
    subjectId: z.string().uuid(),
    dueDate: z.string(),
    attachmentUrl: z.string().optional(),
  }),
});

router.post('/', requireAuth, requireRole('ADMIN', 'TEACHER'), validate(createHwSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const { title, description, classId, sectionId, subjectId, dueDate, attachmentUrl } = req.body;

    // Get current teacher id if logged in as teacher, otherwise pick default
    let teacherId: string | null = null;
    const tRes = await query('SELECT id FROM teachers WHERE user_id = $1', [req.user?.id]);
    if (tRes.rows.length > 0) {
      teacherId = tRes.rows[0].id;
    } else {
      const firstT = await query('SELECT id FROM teachers WHERE school_id = $1 LIMIT 1', [schoolId]);
      teacherId = firstT.rows[0]?.id;
    }

    const result = await query(`
      INSERT INTO homeworks (school_id, class_id, section_id, subject_id, teacher_id, title, description, due_date, attachment_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `, [schoolId, classId, sectionId, subjectId, teacherId, title, description, dueDate, attachmentUrl || null]);

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// List Study Materials
router.get('/materials', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const classId = req.query.classId as string;
    const category = req.query.category as string;

    const params: any[] = [schoolId];
    let whereClauses = ['sm.school_id = $1'];

    if (classId) {
      params.push(classId);
      whereClauses.push(`sm.class_id = $${params.length}`);
    }
    if (category) {
      params.push(category);
      whereClauses.push(`sm.category = $${params.length}`);
    }

    const materials = await query(`
      SELECT sm.id, sm.title, sm.description, sm.category, sm.file_url, sm.file_type, sm.file_size_kb,
             sm.created_at, c.name as class_name, sub.name as subject_name,
             CONCAT(u.first_name, ' ', u.last_name) as uploaded_by_name
      FROM study_materials sm
      JOIN classes c ON sm.class_id = c.id
      JOIN subjects sub ON sm.subject_id = sub.id
      LEFT JOIN users u ON sm.uploaded_by = u.id
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY sm.created_at DESC
    `, params);

    res.json({ success: true, data: materials.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create Study Material
const createMaterialSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    description: z.string().optional(),
    category: z.string().optional(),
    classId: z.string().uuid(),
    subjectId: z.string().uuid(),
    fileUrl: z.string().optional(),
    fileType: z.string().optional(),
    fileSizeKb: z.number().optional(),
  }),
});

router.post('/materials', requireAuth, requireRole('ADMIN', 'TEACHER'), validate(createMaterialSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const userId = req.user?.id;
    const { title, description, category, classId, subjectId, fileUrl, fileType, fileSizeKb } = req.body;

    const result = await query(`
      INSERT INTO study_materials (school_id, class_id, subject_id, uploaded_by, title, description, category, file_url, file_type, file_size_kb)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `, [
      schoolId,
      classId,
      subjectId,
      userId,
      title,
      description || '',
      category || 'CURRICULUM',
      fileUrl || 'https://eduflow.edu/docs/sample-handbook.pdf',
      fileType || 'PDF',
      fileSizeKb || 2048,
    ]);

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
