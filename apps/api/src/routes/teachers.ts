import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query, withTransaction } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;

    const teachers = await query(`
      SELECT t.id, t.employee_no, t.qualification, t.experience_years, t.specialization,
             TO_CHAR(t.joining_date, 'YYYY-MM-DD') as joining_date, t.status,
             u.id as user_id, u.first_name, u.last_name, u.email, u.phone, u.avatar_url
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      WHERE t.school_id = $1
      ORDER BY u.first_name ASC
    `, [schoolId]);

    // Assignments
    const assignmentsRes = await query(`
      SELECT ta.id, ta.teacher_id, c.name as class_name, sec.name as section_name, sub.name as subject_name
      FROM teacher_assignments ta
      JOIN classes c ON ta.class_id = c.id
      JOIN sections sec ON ta.section_id = sec.id
      JOIN subjects sub ON ta.subject_id = sub.id
    `);

    const assignmentsByTeacher: Record<string, any[]> = {};
    for (const a of assignmentsRes.rows) {
      if (!assignmentsByTeacher[a.teacher_id]) {
        assignmentsByTeacher[a.teacher_id] = [];
      }
      assignmentsByTeacher[a.teacher_id].push({
        id: a.id,
        className: a.class_name,
        sectionName: a.section_name,
        subjectName: a.subject_name
      });
    }

    res.json({
      success: true,
      data: teachers.rows.map(t => ({
        id: t.id,
        employeeNo: t.employee_no,
        name: `${t.first_name} ${t.last_name}`,
        firstName: t.first_name,
        lastName: t.last_name,
        email: t.email,
        phone: t.phone,
        qualification: t.qualification,
        experienceYears: t.experience_years,
        specialization: t.specialization,
        joiningDate: t.joining_date,
        status: t.status,
        avatarUrl: t.avatar_url,
        assignments: assignmentsByTeacher[t.id] || []
      }))
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const createTeacherSchema = z.object({
  body: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().optional(),
    employeeNo: z.string().min(1),
    qualification: z.string().optional(),
    experienceYears: z.number().nonnegative().optional(),
    specialization: z.string().optional(),
    joiningDate: z.string().optional(),
  }),
});

router.post('/', requireAuth, validate(createTeacherSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const {
      firstName,
      lastName,
      email,
      phone,
      employeeNo,
      qualification,
      experienceYears,
      specialization,
      joiningDate
    } = req.body;

    const teacher = await withTransaction(async (client) => {
      const defaultPasswordHash = await bcrypt.hash('password123', 10);
      const userRes = await client.query(`
        INSERT INTO users (school_id, email, password_hash, first_name, last_name, role, phone, avatar_url)
        VALUES ($1, $2, $3, $4, $5, 'TEACHER', $6, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150')
        RETURNING id;
      `, [schoolId, email.toLowerCase(), defaultPasswordHash, firstName, lastName, phone || null]);

      const userId = userRes.rows[0].id;

      const tRes = await client.query(`
        INSERT INTO teachers (user_id, school_id, employee_no, qualification, experience_years, specialization, joining_date, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'ACTIVE')
        RETURNING id, employee_no, qualification, experience_years, specialization, TO_CHAR(joining_date, 'YYYY-MM-DD') as joining_date, status;
      `, [
        userId,
        schoolId,
        employeeNo,
        qualification || 'B.Ed, M.Sc',
        experienceYears || 3,
        specialization || 'General',
        joiningDate || new Date().toISOString().split('T')[0]
      ]);

      return {
        ...tRes.rows[0],
        name: `${firstName} ${lastName}`,
        firstName,
        lastName,
        email,
        phone,
        assignments: []
      };
    });

    res.status(201).json({ success: true, data: teacher });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(400).json({ success: false, error: 'Email or Employee number already registered.' });
      return;
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
