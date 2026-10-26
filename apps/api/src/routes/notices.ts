import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Get notices
router.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const userRole = req.user?.role;

    const params: any[] = [schoolId];
    let whereClause = 'n.school_id = $1';

    if (userRole === 'TEACHER') {
      whereClause += " AND n.target IN ('ALL', 'TEACHERS')";
    } else if (userRole === 'STUDENT') {
      whereClause += " AND n.target IN ('ALL', 'STUDENTS')";
    } else if (userRole === 'PARENT') {
      whereClause += " AND n.target IN ('ALL', 'PARENTS')";
    }

    const notices = await query(`
      SELECT n.id, n.title, n.content, n.target, n.is_pinned,
             TO_CHAR(n.created_at, 'YYYY-MM-DD HH24:MI') as created_at,
             CONCAT(u.first_name, ' ', u.last_name) as published_by_name
      FROM notices n
      LEFT JOIN users u ON n.published_by = u.id
      WHERE ${whereClause}
      ORDER BY n.is_pinned DESC, n.created_at DESC
    `, params);

    res.json({ success: true, data: notices.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create notice
const createNoticeSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    content: z.string().min(5),
    target: z.enum(['ALL', 'TEACHERS', 'STUDENTS', 'PARENTS', 'CLASS']),
    targetClassId: z.string().uuid().optional(),
    isPinned: z.boolean().optional(),
  }),
});

router.post('/', requireAuth, requirePermission('notice.create'), validate(createNoticeSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const userId = req.user?.id;
    const { title, content, target, targetClassId, isPinned } = req.body;

    const result = await query(`
      INSERT INTO notices (school_id, title, content, target, target_class_id, published_by, is_pinned)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `, [schoolId, title, content, target, targetClassId || null, userId, isPinned || false]);

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get calendar events
router.get('/calendar', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;

    const events = await query(`
      SELECT id, title, description, TO_CHAR(start_date, 'YYYY-MM-DD') as start_date,
             TO_CHAR(end_date, 'YYYY-MM-DD') as end_date, category
      FROM calendar_events
      WHERE school_id = $1
      ORDER BY start_date ASC
    `, [schoolId]);

    res.json({ success: true, data: events.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
