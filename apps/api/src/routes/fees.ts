import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Get Fee Heads
router.get('/heads', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const heads = await query(`
      SELECT id, name, code, frequency, amount, description
      FROM fee_heads
      WHERE school_id = $1
      ORDER BY name ASC
    `, [schoolId]);

    res.json({ success: true, data: heads.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create Fee Head
const createHeadSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    code: z.string().min(2),
    frequency: z.enum(['ONE_TIME', 'MONTHLY', 'TERMLY', 'ANNUAL']).optional(),
    amount: z.number().positive(),
    description: z.string().optional(),
  }),
});

router.post('/heads', requireAuth, validate(createHeadSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const { name, code, frequency, amount, description } = req.body;
    const r = await query(`
      INSERT INTO fee_heads (school_id, name, code, frequency, amount, description)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `, [schoolId, name, code.toUpperCase(), frequency || 'TERMLY', amount, description || null]);
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create Invoice
const createInvoiceSchema = z.object({
  body: z.object({
    studentId: z.string().uuid(),
    feeHeadId: z.string().uuid(),
    dueDate: z.string(),
    concessionAmount: z.number().nonnegative().optional(),
  }),
});

router.post('/invoices', requireAuth, validate(createInvoiceSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const { studentId, feeHeadId, dueDate, concessionAmount = 0 } = req.body;

    const fhRes = await query('SELECT amount FROM fee_heads WHERE id = $1', [feeHeadId]);
    if (fhRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Fee head not found' });
      return;
    }
    const baseAmount = parseFloat(fhRes.rows[0].amount);
    const netAmount = Math.max(0, baseAmount - concessionAmount);

    const ayRes = await query('SELECT id FROM academic_years WHERE school_id = $1 AND is_current = TRUE LIMIT 1', [schoolId]);
    const ayId = ayRes.rows[0]?.id;

    const cntRes = await query('SELECT COUNT(*) as cnt FROM student_invoices WHERE school_id = $1', [schoolId]);
    const invoiceNo = `INV-2026-${String(parseInt(cntRes.rows[0].cnt, 10) + 1).padStart(4, '0')}`;

    const invRes = await query(`
      INSERT INTO student_invoices (school_id, invoice_no, student_id, fee_head_id, academic_year_id, amount, concession_amount, net_amount, paid_amount, balance_amount, due_date, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $8, $9, 'PENDING')
      RETURNING *;
    `, [schoolId, invoiceNo, studentId, feeHeadId, ayId, baseAmount, concessionAmount, netAmount, dueDate]);

    res.status(201).json({ success: true, data: invRes.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Invoices list
router.get('/invoices', requireAuth, requirePermission('fee.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const status = req.query.status as string;
    const classId = req.query.classId as string;
    const studentId = req.query.studentId as string;

    const params: any[] = [schoolId];
    let whereClauses = ['inv.school_id = $1'];

    if (status) {
      params.push(status);
      whereClauses.push(`inv.status = $${params.length}`);
    }
    if (classId) {
      params.push(classId);
      whereClauses.push(`s.class_id = $${params.length}`);
    }
    if (studentId) {
      params.push(studentId);
      whereClauses.push(`inv.student_id = $${params.length}`);
    }

    const invoices = await query(`
      SELECT inv.id, inv.invoice_no, inv.amount, inv.concession_amount, inv.net_amount,
             inv.paid_amount, inv.balance_amount, TO_CHAR(inv.due_date, 'YYYY-MM-DD') as due_date,
             inv.status, TO_CHAR(inv.created_at, 'YYYY-MM-DD') as created_at,
             fh.name as fee_head_name,
             s.id as student_id, s.admission_no, CONCAT(s.first_name, ' ', s.last_name) as student_name,
             c.name as class_name, sec.name as section_name
      FROM student_invoices inv
      JOIN fee_heads fh ON inv.fee_head_id = fh.id
      JOIN students s ON inv.student_id = s.id
      JOIN classes c ON s.class_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY inv.created_at DESC
    `, params);

    res.json({ success: true, data: invoices.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Record Payment with Database Transaction
const paymentSchema = z.object({
  body: z.object({
    invoiceId: z.string().uuid(),
    amount: z.number().positive(),
    paymentMethod: z.enum(['CASH', 'CHEQUE', 'DEMAND_DRAFT', 'ONLINE', 'CARD']),
    referenceNo: z.string().optional(),
    remarks: z.string().optional(),
  }),
});

router.post('/payments', requireAuth, requirePermission('fee.collect'), validate(paymentSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;
    const userId = req.user?.id;
    const { invoiceId, amount, paymentMethod, referenceNo, remarks } = req.body;

    const receipt = await withTransaction(async (client) => {
      // 1. Fetch current invoice with lock
      const invRes = await client.query(`
        SELECT id, student_id, net_amount, paid_amount, balance_amount, status
        FROM student_invoices
        WHERE id = $1 AND school_id = $2
        FOR UPDATE
      `, [invoiceId, schoolId]);

      if (invRes.rows.length === 0) {
        throw new Error('Invoice not found');
      }

      const inv = invRes.rows[0];
      const curBal = parseFloat(inv.balance_amount);
      if (amount > curBal + 0.001) {
        throw new Error(`Payment amount ($${amount}) exceeds remaining balance ($${curBal})`);
      }

      const newPaid = parseFloat(inv.paid_amount) + amount;
      const newBal = curBal - amount;
      const newStatus = newBal <= 0 ? 'PAID' : 'PARTIALLY_PAID';

      // 2. Generate unique receipt number
      const recRes = await client.query(`
        SELECT COUNT(*) as cnt FROM payments WHERE school_id = $1
      `, [schoolId]);
      const nextNum = parseInt(recRes.rows[0].cnt, 10) + 1;
      const receiptNo = `REC-2026-${String(nextNum).padStart(4, '0')}`;

      // 3. Insert payment
      const pRes = await client.query(`
        INSERT INTO payments (school_id, receipt_no, invoice_id, student_id, amount, payment_method, reference_no, remarks, received_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, receipt_no, amount, created_at;
      `, [schoolId, receiptNo, invoiceId, inv.student_id, amount, paymentMethod, referenceNo || null, remarks || null, userId]);

      // 4. Update invoice balance and status
      await client.query(`
        UPDATE student_invoices
        SET paid_amount = $1, balance_amount = $2, status = $3, updated_at = NOW()
        WHERE id = $4
      `, [newPaid, newBal, newStatus, invoiceId]);

      // 5. Audit Log
      await client.query(`
        INSERT INTO audit_logs (school_id, user_id, action, entity, entity_id, details)
        VALUES ($1, $2, 'RECORD_PAYMENT', 'payment', $3, $4)
      `, [schoolId, userId, pRes.rows[0].id, JSON.stringify({ receiptNo, amount, invoiceId, newBalance: newBal })]);

      return pRes.rows[0];
    });

    res.status(201).json({ success: true, message: 'Payment recorded successfully', data: receipt });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Printable Receipt details
router.get('/receipts/:id', requireAuth, requirePermission('fee.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schoolId = req.user?.schoolId;

    const receiptRes = await query(`
      SELECT p.id, p.receipt_no, p.amount, p.payment_method, p.reference_no, p.remarks,
             TO_CHAR(p.created_at, 'YYYY-MM-DD HH24:MI') as payment_date,
             inv.invoice_no, fh.name as fee_head_name, inv.net_amount, inv.balance_amount as remaining_balance,
             s.admission_no, CONCAT(s.first_name, ' ', s.last_name) as student_name,
             c.name as class_name, sec.name as section_name,
             sch.name as school_name, sch.address as school_address, sch.phone as school_phone,
             CONCAT(u.first_name, ' ', u.last_name) as cashier_name
      FROM payments p
      JOIN student_invoices inv ON p.invoice_id = inv.id
      JOIN fee_heads fh ON inv.fee_head_id = fh.id
      JOIN students s ON p.student_id = s.id
      JOIN classes c ON s.class_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      JOIN schools sch ON p.school_id = sch.id
      LEFT JOIN users u ON p.received_by = u.id
      WHERE (p.id = $1 OR p.receipt_no = $1) AND p.school_id = $2
    `, [id, schoolId]);

    if (receiptRes.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Receipt not found' });
      return;
    }

    res.json({ success: true, data: receiptRes.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Fee Defaulters list
router.get('/defaulters', requireAuth, requirePermission('fee.read'), async (req: Request, res: Response): Promise<void> => {
  try {
    const schoolId = req.user?.schoolId;

    const defaulters = await query(`
      SELECT s.id as student_id, s.admission_no, CONCAT(s.first_name, ' ', s.last_name) as student_name,
             c.name as class_name, sec.name as section_name,
             SUM(inv.balance_amount) as total_due,
             COUNT(inv.id) as pending_invoices_count,
             g.first_name as guardian_first_name, g.last_name as guardian_last_name, g.phone as guardian_phone
      FROM student_invoices inv
      JOIN students s ON inv.student_id = s.id
      JOIN classes c ON s.class_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN student_guardians sg ON s.id = sg.student_id AND sg.is_primary = TRUE
      LEFT JOIN guardians g ON sg.guardian_id = g.id
      WHERE inv.school_id = $1 AND inv.balance_amount > 0 AND inv.status IN ('PENDING', 'PARTIALLY_PAID')
      GROUP BY s.id, s.admission_no, s.first_name, s.last_name, c.name, sec.name, g.first_name, g.last_name, g.phone
      ORDER BY total_due DESC
    `, [schoolId]);

    res.json({ success: true, data: defaulters.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
