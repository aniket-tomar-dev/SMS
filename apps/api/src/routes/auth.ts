import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../db';
import { requireAuth, signToken } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { RoleType } from '@eduflow/shared-types';

const router = Router();

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

router.post('/login', validate(loginSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const userRes = await query(`
      SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.role, u.phone, u.avatar_url, u.school_id,
             s.name as school_name, s.currency
      FROM users u
      LEFT JOIN schools s ON u.school_id = s.id
      WHERE LOWER(u.email) = LOWER($1) AND u.is_active = TRUE
    `, [email]);

    if (userRes.rows.length === 0) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    const user = userRes.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    // Get permissions
    const permRes = await query(`
      SELECT DISTINCT p.code
      FROM permissions p
      JOIN role_permissions rp ON p.id = rp.permission_id
      JOIN roles r ON rp.role_id = r.id
      WHERE r.name = $1
    `, [user.role]);

    const token = signToken({ id: user.id });

    // Optional student or teacher id
    let linkedStudentId = null;
    let linkedTeacherId = null;
    if (user.role === 'STUDENT') {
      const s = await query('SELECT id FROM students WHERE user_id = $1', [user.id]);
      if (s.rows.length > 0) linkedStudentId = s.rows[0].id;
    } else if (user.role === 'TEACHER') {
      const t = await query('SELECT id FROM teachers WHERE user_id = $1', [user.id]);
      if (t.rows.length > 0) linkedTeacherId = t.rows[0].id;
    }

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
          phone: user.phone,
          avatarUrl: user.avatar_url,
          schoolId: user.school_id,
          schoolName: user.school_name,
          currency: user.currency || 'USD',
          permissions: permRes.rows.map(r => r.code),
          linkedStudentId,
          linkedTeacherId
        }
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Quick switch between demo roles for development & evaluation
router.post('/switch-demo', async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = req.body as { role: RoleType };
    const emailMap: Record<RoleType, string> = {
      ADMIN: 'admin@eduflow.edu',
      TEACHER: 'teacher@eduflow.edu',
      STUDENT: 'student@eduflow.edu',
      PARENT: 'parent@eduflow.edu'
    };

    const targetEmail = emailMap[role] || 'admin@eduflow.edu';

    const userRes = await query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone, u.avatar_url, u.school_id,
             s.name as school_name, s.currency
      FROM users u
      LEFT JOIN schools s ON u.school_id = s.id
      WHERE LOWER(u.email) = LOWER($1)
    `, [targetEmail]);

    if (userRes.rows.length === 0) {
      res.status(404).json({ success: false, error: `Demo account for ${role} not found` });
      return;
    }

    const user = userRes.rows[0];
    const permRes = await query(`
      SELECT DISTINCT p.code
      FROM permissions p
      JOIN role_permissions rp ON p.id = rp.permission_id
      JOIN roles r ON rp.role_id = r.id
      WHERE r.name = $1
    `, [user.role]);

    const token = signToken({ id: user.id });

    let linkedStudentId = null;
    let linkedTeacherId = null;
    if (user.role === 'STUDENT') {
      const s = await query('SELECT id FROM students WHERE user_id = $1', [user.id]);
      if (s.rows.length > 0) linkedStudentId = s.rows[0].id;
    } else if (user.role === 'TEACHER') {
      const t = await query('SELECT id FROM teachers WHERE user_id = $1', [user.id]);
      if (t.rows.length > 0) linkedTeacherId = t.rows[0].id;
    }

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
          phone: user.phone,
          avatarUrl: user.avatar_url,
          schoolId: user.school_id,
          schoolName: user.school_name,
          currency: user.currency || 'USD',
          permissions: permRes.rows.map(r => r.code),
          linkedStudentId,
          linkedTeacherId
        }
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/me', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userRes = await query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone, u.avatar_url, u.school_id,
             s.name as school_name, s.currency
      FROM users u
      LEFT JOIN schools s ON u.school_id = s.id
      WHERE u.id = $1
    `, [req.user?.id]);

    if (userRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const user = userRes.rows[0];
    let linkedStudentId = null;
    let linkedTeacherId = null;
    if (user.role === 'STUDENT') {
      const s = await query('SELECT id FROM students WHERE user_id = $1', [user.id]);
      if (s.rows.length > 0) linkedStudentId = s.rows[0].id;
    } else if (user.role === 'TEACHER') {
      const t = await query('SELECT id FROM teachers WHERE user_id = $1', [user.id]);
      if (t.rows.length > 0) linkedTeacherId = t.rows[0].id;
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        phone: user.phone,
        avatarUrl: user.avatar_url,
        schoolId: user.school_id,
        schoolName: user.school_name,
        currency: user.currency || 'USD',
        permissions: req.user?.permissions || [],
        linkedStudentId,
        linkedTeacherId
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
