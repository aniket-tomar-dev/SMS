import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../db';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Get Classes with Sections and student counts
router.get('/classes', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;

    const classesRes = await query(`
      SELECT c.id, c.name, c.grade_level,
             json_agg(
               json_build_object(
                 'id', sec.id,
                 'name', sec.name,
                 'room', sec.room,
                 'capacity', sec.capacity,
                 'classTeacherId', sec.class_teacher_id,
                 'classTeacherName', CONCAT(u.first_name, ' ', u.last_name),
                 'studentCount', (SELECT COUNT(*) FROM students s WHERE s.section_id = sec.id)
               ) ORDER BY sec.name
             ) as sections
      FROM classes c
      JOIN sections sec ON c.id = sec.class_id
      LEFT JOIN users u ON sec.class_teacher_id = u.id
      WHERE c.school_id = $1
      GROUP BY c.id, c.name, c.grade_level
      ORDER BY c.grade_level ASC
    `, [schoolId]);

    res.json({ success: true, data: classesRes.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Subjects
router.get('/subjects', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const subjects = await query(`
      SELECT id, name, code, description
      FROM subjects
      WHERE school_id = $1
      ORDER BY name ASC
    `, [schoolId]);

    res.json({ success: true, data: subjects.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Timetable
router.get('/timetable', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const classId = req.query.classId as string;
    const sectionId = req.query.sectionId as string;

    const periodsRes = await query(`
      SELECT id, period_number, TO_CHAR(start_time, 'HH24:MI') as start_time,
             TO_CHAR(end_time, 'HH24:MI') as end_time, is_break, name
      FROM periods
      WHERE school_id = $1
      ORDER BY period_number ASC
    `, [schoolId]);

    let timetableRes;
    if (classId && sectionId) {
      timetableRes = await query(`
        SELECT te.id, te.day_of_week, te.period_id, te.room, te.teacher_id,
               sub.name as subject_name, sub.code as subject_code,
               CONCAT(u.first_name, ' ', u.last_name) as teacher_name
        FROM timetable_entries te
        JOIN subjects sub ON te.subject_id = sub.id
        JOIN teachers t ON te.teacher_id = t.id
        JOIN users u ON t.user_id = u.id
        WHERE te.school_id = $1 AND te.class_id = $2 AND te.section_id = $3
      `, [schoolId, classId, sectionId]);
    } else {
      timetableRes = await query(`
        SELECT te.id, te.day_of_week, te.period_id, te.room, te.teacher_id,
               c.name as class_name, sec.name as section_name,
               sub.name as subject_name, sub.code as subject_code,
               CONCAT(u.first_name, ' ', u.last_name) as teacher_name
        FROM timetable_entries te
        JOIN classes c ON te.class_id = c.id
        JOIN sections sec ON te.section_id = sec.id
        JOIN subjects sub ON te.subject_id = sub.id
        JOIN teachers t ON te.teacher_id = t.id
        JOIN users u ON t.user_id = u.id
        WHERE te.school_id = $1
      `, [schoolId]);
    }

    res.json({
      success: true,
      data: {
        periods: periodsRes.rows,
        entries: timetableRes.rows
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
