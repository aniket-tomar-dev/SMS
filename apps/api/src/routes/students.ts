import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// List students with pagination, search, and filters
router.get('/', requireAuth, requirePermission('student.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const page = parseInt(req.query.page as string || '1', 10);
    const pageSize = parseInt(req.query.pageSize as string || '10', 10);
    const classId = req.query.classId as string;
    const sectionId = req.query.sectionId as string;
    const status = req.query.status as string;
    const search = ((req.query.search as string) || '').trim();

    const offset = (page - 1) * pageSize;
    const params: any[] = [schoolId];
    let whereClauses = ['s.school_id = $1'];

    if (classId) {
      params.push(classId);
      whereClauses.push(`s.class_id = $${params.length}`);
    }

    if (sectionId) {
      params.push(sectionId);
      whereClauses.push(`s.section_id = $${params.length}`);
    }

    if (status) {
      params.push(status);
      whereClauses.push(`s.status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      whereClauses.push(`(s.first_name ILIKE $${params.length} OR s.last_name ILIKE $${params.length} OR s.admission_no ILIKE $${params.length})`);
    }

    const whereSql = whereClauses.join(' AND ');

    // Total count
    const countRes = await query(`
      SELECT COUNT(*) as total
      FROM students s
      WHERE ${whereSql}
    `, params);
    const total = parseInt(countRes.rows[0]?.total || '0', 10);

    // Items
    const itemsRes = await query(`
      SELECT s.id, s.admission_no, s.roll_no, s.first_name, s.last_name, s.gender,
             TO_CHAR(s.dob, 'YYYY-MM-DD') as dob, s.blood_group, s.status,
             c.name as class_name, sec.name as section_name, s.class_id, s.section_id,
             u.email, s.created_at,
             g.first_name as guardian_first_name, g.last_name as guardian_last_name, g.phone as guardian_phone
      FROM students s
      JOIN classes c ON s.class_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN student_guardians sg ON s.id = sg.student_id AND sg.is_primary = TRUE
      LEFT JOIN guardians g ON sg.guardian_id = g.id
      WHERE ${whereSql}
      ORDER BY s.first_name ASC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, pageSize, offset]);

    res.json({
      success: true,
      data: {
        items: itemsRes.rows.map(r => ({
          id: r.id,
          admissionNo: r.admission_no,
          rollNo: r.roll_no,
          firstName: r.first_name,
          lastName: r.last_name,
          name: `${r.first_name} ${r.last_name}`,
          gender: r.gender,
          dob: r.dob,
          bloodGroup: r.blood_group,
          status: r.status,
          className: r.class_name,
          sectionName: r.section_name,
          classId: r.class_id,
          sectionId: r.section_id,
          email: r.email,
          guardianName: r.guardian_first_name ? `${r.guardian_first_name} ${r.guardian_last_name}` : 'N/A',
          guardianPhone: r.guardian_phone || 'N/A',
          createdAt: r.created_at
        })),
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create new student
const createStudentSchema = z.object({
  body: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    admissionNo: z.string().min(1),
    rollNo: z.string().optional(),
    gender: z.string(),
    dob: z.string(),
    bloodGroup: z.string().optional(),
    address: z.string().optional(),
    classId: z.string().uuid(),
    sectionId: z.string().uuid(),
    guardianName: z.string().optional(),
    guardianPhone: z.string().optional(),
    guardianRelation: z.string().optional(),
  }),
});

router.post('/', requireAuth, requirePermission('student.create'), validate(createStudentSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const { firstName, lastName, admissionNo, rollNo, gender, dob, bloodGroup, address, classId, sectionId, guardianName, guardianPhone, guardianRelation } = req.body;

    // Get current academic year
    const ayRes = await query('SELECT id FROM academic_years WHERE school_id = $1 AND is_current = TRUE LIMIT 1', [schoolId]);
    const ayId = ayRes.rows[0]?.id;

    const newStudent = await withTransaction(async (client) => {
      const sRes = await client.query(`
        INSERT INTO students (school_id, admission_no, roll_no, first_name, last_name, gender, dob, blood_group, address, class_id, section_id, academic_year_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id, admission_no, first_name, last_name;
      `, [schoolId, admissionNo, rollNo || null, firstName, lastName, gender, dob, bloodGroup || null, address || null, classId, sectionId, ayId]);

      const studentId = sRes.rows[0].id;

      if (guardianName && guardianPhone) {
        const parts = guardianName.split(' ');
        const gFirst = parts[0];
        const gLast = parts.slice(1).join(' ') || 'Guardian';
        const gRes = await client.query(`
          INSERT INTO guardians (school_id, first_name, last_name, relationship, phone)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id;
        `, [schoolId, gFirst, gLast, guardianRelation || 'Parent', guardianPhone]);

        await client.query(`
          INSERT INTO student_guardians (student_id, guardian_id, is_primary)
          VALUES ($1, $2, TRUE);
        `, [studentId, gRes.rows[0].id]);
      }

      // Record audit log
      await client.query(`
        INSERT INTO audit_logs (school_id, user_id, action, entity, entity_id, details)
        VALUES ($1, $2, 'CREATE', 'student', $3, $4)
      `, [schoolId, req.user?.id, studentId, JSON.stringify({ admissionNo, name: `${firstName} ${lastName}` })]);

      return sRes.rows[0];
    });

    res.status(201).json({ success: true, data: newStudent });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(400).json({ success: false, error: 'Admission number already exists.' });
      return;
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Student Detail with full profile, attendance, results, fees, guardians
router.get('/:id', requireAuth, requirePermission('student.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schoolId = req.user?.schoolId;

    const sRes = await query(`
      SELECT s.*, c.name as class_name, sec.name as section_name, u.email
      FROM students s
      JOIN classes c ON s.class_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.id = $1 AND s.school_id = $2
    `, [id, schoolId]);

    if (sRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Student not found' });
      return;
    }
    const student = sRes.rows[0];

    // Guardians
    const gRes = await query(`
      SELECT g.*, sg.is_primary
      FROM guardians g
      JOIN student_guardians sg ON g.id = sg.guardian_id
      WHERE sg.student_id = $1
    `, [id]);

    // Attendance stats
    const attRes = await query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'PRESENT') as present,
        COUNT(*) FILTER (WHERE status = 'ABSENT') as absent,
        COUNT(*) FILTER (WHERE status = 'LATE') as late,
        COUNT(*) FILTER (WHERE status = 'LEAVE') as leave
      FROM attendance_records ar
      JOIN attendance_sessions s ON ar.session_id = s.id
      WHERE ar.student_id = $1
    `, [id]);

    // Recent results
    const resRes = await query(`
      SELECT sr.*, a.title as exam_title, a.type as exam_type, TO_CHAR(a.exam_date, 'YYYY-MM-DD') as exam_date, sub.name as subject_name
      FROM student_results sr
      JOIN assessments a ON sr.assessment_id = a.id
      JOIN subjects sub ON a.subject_id = sub.id
      WHERE sr.student_id = $1 AND a.status = 'PUBLISHED'
      ORDER BY a.exam_date DESC
    `, [id]);

    // Invoices and balance
    const invRes = await query(`
      SELECT inv.*, fh.name as fee_head_name, TO_CHAR(inv.due_date, 'YYYY-MM-DD') as due_date_str
      FROM student_invoices inv
      JOIN fee_heads fh ON inv.fee_head_id = fh.id
      WHERE inv.student_id = $1
      ORDER BY inv.created_at DESC
    `, [id]);

    // Payments
    const payRes = await query(`
      SELECT p.*, TO_CHAR(p.created_at, 'YYYY-MM-DD HH24:MI') as payment_date
      FROM payments p
      WHERE p.student_id = $1
      ORDER BY p.created_at DESC
    `, [id]);

    res.json({
      success: true,
      data: {
        student: {
          id: student.id,
          admissionNo: student.admission_no,
          rollNo: student.roll_no,
          firstName: student.first_name,
          lastName: student.last_name,
          gender: student.gender,
          dob: student.dob,
          bloodGroup: student.blood_group,
          address: student.address,
          className: student.class_name,
          sectionName: student.section_name,
          status: student.status,
          email: student.email,
        },
        guardians: gRes.rows,
        attendanceStats: attRes.rows[0],
        examResults: resRes.rows,
        invoices: invRes.rows,
        payments: payRes.rows
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Student financial ledger
router.get('/:id/ledger', requireAuth, requirePermission('fee.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schoolId = req.user?.schoolId;

    const sRes = await query(`
      SELECT s.id, CONCAT(s.first_name, ' ', s.last_name) as student_name, s.admission_no, c.name as class_name
      FROM students s
      JOIN classes c ON s.class_id = c.id
      WHERE s.id = $1 AND s.school_id = $2
    `, [id, schoolId]);

    if (sRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Student not found' });
      return;
    }

    const invoices = await query(`
      SELECT inv.id, inv.invoice_no, fh.name as description, inv.amount, inv.concession_amount,
             inv.net_amount, inv.paid_amount, inv.balance_amount, TO_CHAR(inv.created_at, 'YYYY-MM-DD') as date,
             inv.status
      FROM student_invoices inv
      JOIN fee_heads fh ON inv.fee_head_id = fh.id
      WHERE inv.student_id = $1
      ORDER BY inv.created_at ASC
    `, [id]);

    const payments = await query(`
      SELECT p.id, p.receipt_no, p.amount, p.payment_method, p.reference_no,
             TO_CHAR(p.created_at, 'YYYY-MM-DD') as date, p.invoice_id
      FROM payments p
      WHERE p.student_id = $1
      ORDER BY p.created_at ASC
    `, [id]);

    res.json({
      success: true,
      data: {
        student: sRes.rows[0],
        invoices: invoices.rows,
        payments: payments.rows
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
