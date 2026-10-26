import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../db';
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

export default router;
