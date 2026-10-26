import { Router, Request, Response } from 'express';
import { query } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

const router = Router();

// Financial Day Book / Collection Report
router.get('/daybook', requireAuth, requirePermission('fee.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const startDate = (req.query.startDate as string) || '2026-08-01';
    const endDate = (req.query.endDate as string) || '2026-12-31';

    const payments = await query(`
      SELECT p.id, p.receipt_no, p.amount, p.payment_method, p.reference_no,
             TO_CHAR(p.created_at, 'YYYY-MM-DD HH24:MI') as date,
             CONCAT(s.first_name, ' ', s.last_name) as student_name,
             s.admission_no, c.name as class_name, fh.name as fee_head_name,
             CONCAT(u.first_name, ' ', u.last_name) as received_by_name
      FROM payments p
      JOIN student_invoices inv ON p.invoice_id = inv.id
      JOIN fee_heads fh ON inv.fee_head_id = fh.id
      JOIN students s ON p.student_id = s.id
      JOIN classes c ON s.class_id = c.id
      LEFT JOIN users u ON p.received_by = u.id
      WHERE p.school_id = $1 AND p.created_at::date BETWEEN $2 AND $3
      ORDER BY p.created_at DESC
    `, [schoolId, startDate, endDate]);

    const totalCollected = payments.rows.reduce((sum, r) => sum + parseFloat(r.amount), 0);

    res.json({
      success: true,
      data: {
        totalCollected,
        transactionCount: payments.rows.length,
        items: payments.rows
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Attendance Report by Class
router.get('/attendance-summary', requireAuth, requirePermission('attendance.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;

    const summary = await query(`
      SELECT c.id as class_id, c.name as class_name, sec.id as section_id, sec.name as section_name,
             COUNT(DISTINCT s.id) as enrolled_students,
             COUNT(ar.id) as total_attendance_entries,
             COUNT(ar.id) FILTER (WHERE ar.status = 'PRESENT') as present_count,
             COUNT(ar.id) FILTER (WHERE ar.status = 'ABSENT') as absent_count,
             COUNT(ar.id) FILTER (WHERE ar.status = 'LATE') as late_count
      FROM classes c
      JOIN sections sec ON c.id = sec.class_id
      LEFT JOIN students s ON sec.id = s.section_id AND s.status = 'ACTIVE'
      LEFT JOIN attendance_sessions sess ON sec.id = sess.section_id
      LEFT JOIN attendance_records ar ON sess.id = ar.session_id
      WHERE c.school_id = $1
      GROUP BY c.id, c.name, sec.id, sec.name
      ORDER BY c.grade_level ASC, sec.name ASC
    `, [schoolId]);

    res.json({
      success: true,
      data: summary.rows.map(r => {
        const total = parseInt(r.total_attendance_entries || '0', 10);
        const present = parseInt(r.present_count || '0', 10);
        return {
          ...r,
          attendanceRate: total > 0 ? Math.round((present / total) * 100) : 100
        };
      })
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
