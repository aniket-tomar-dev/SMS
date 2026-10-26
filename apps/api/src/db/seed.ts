import bcrypt from 'bcryptjs';
import { pool } from './index';

async function seed() {
  console.log('🌱 Starting EduFlow synthetic seed...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Clear existing data in reverse dependency order
    console.log('🧹 Cleaning existing tables...');
    await client.query(`
      TRUNCATE TABLE 
        audit_logs, messages, conversation_members, conversations,
        student_results, assessments, grading_scales,
        calendar_events, notices, timetable_entries, periods,
        study_materials, homeworks, payments, student_invoices, fee_heads,
        attendance_records, attendance_sessions,
        student_guardians, guardians, students,
        teacher_assignments, teachers, class_subjects, subjects,
        sections, classes, user_roles, role_permissions, permissions, users, roles,
        academic_years, schools
      CASCADE;
    `);

    // 1. School
    console.log('🏫 Creating School...');
    const schoolRes = await client.query(`
      INSERT INTO schools (name, code, address, phone, email, currency)
      VALUES ('Oakridge International Academy', 'OIA-2026', '124 Academic Way, Tech Corridor, CA', '+1 (555) 345-6789', 'admin@oakridge.edu', 'USD')
      RETURNING id;
    `);
    const schoolId = schoolRes.rows[0].id;

    // 2. Academic Year
    console.log('📅 Creating Academic Year...');
    const ayRes = await client.query(`
      INSERT INTO academic_years (school_id, name, start_date, end_date, is_current)
      VALUES ($1, '2026 - 2027 Academic Year', '2026-08-15', '2027-06-15', TRUE)
      RETURNING id;
    `, [schoolId]);
    const ayId = ayRes.rows[0].id;

    // 3. Roles
    console.log('🛡️ Creating Roles...');
    const roles = ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'];
    const roleMap: Record<string, string> = {};
    for (const r of roles) {
      const rRes = await client.query(
        'INSERT INTO roles (name, description) VALUES ($1, $2) RETURNING id, name',
        [r, `${r.toLowerCase()} role in EduFlow`]
      );
      roleMap[r] = rRes.rows[0].id;
    }

    // 4. Permissions
    console.log('🔑 Creating Permissions...');
    const perms = [
      { code: 'student.read', desc: 'View student profiles', cat: 'Students' },
      { code: 'student.create', desc: 'Create new student', cat: 'Students' },
      { code: 'student.edit', desc: 'Modify student data', cat: 'Students' },
      { code: 'teacher.manage', desc: 'Manage teachers and assignments', cat: 'Teachers' },
      { code: 'attendance.mark', desc: 'Record attendance', cat: 'Attendance' },
      { code: 'attendance.read', desc: 'View attendance stats', cat: 'Attendance' },
      { code: 'fee.read', desc: 'View fee ledger and records', cat: 'Finance' },
      { code: 'fee.collect', desc: 'Collect payments and print receipts', cat: 'Finance' },
      { code: 'exam.manage', desc: 'Create and edit assessments', cat: 'Examinations' },
      { code: 'exam.publish', desc: 'Publish exam results', cat: 'Examinations' },
      { code: 'notice.create', desc: 'Publish announcements and notices', cat: 'Notices' },
      { code: 'ai.tools', desc: 'Access AI educational assistants', cat: 'AI' },
      { code: 'reports.export', desc: 'Export system audit and financial reports', cat: 'Reports' }
    ];

    for (const p of perms) {
      const pRes = await client.query(
        'INSERT INTO permissions (code, description, category) VALUES ($1, $2, $3) RETURNING id',
        [p.code, p.desc, p.cat]
      );
      // Give all to ADMIN
      await client.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)', [roleMap['ADMIN'], pRes.rows[0].id]);
      if (['attendance.mark', 'attendance.read', 'exam.manage', 'exam.publish', 'notice.create', 'ai.tools', 'student.read'].includes(p.code)) {
        await client.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)', [roleMap['TEACHER'], pRes.rows[0].id]);
      }
      if (['student.read', 'attendance.read', 'ai.tools'].includes(p.code)) {
        await client.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)', [roleMap['STUDENT'], pRes.rows[0].id]);
      }
      if (['student.read', 'attendance.read', 'fee.read'].includes(p.code)) {
        await client.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)', [roleMap['PARENT'], pRes.rows[0].id]);
      }
    }

    // 5. Password hash for all demo accounts
    const passwordHash = await bcrypt.hash('Password@123', 10);

    // 6. Users
    console.log('👤 Creating Users...');
    // Admin
    const adminUser = await client.query(`
      INSERT INTO users (school_id, email, password_hash, first_name, last_name, role, phone, avatar_url)
      VALUES ($1, 'admin@eduflow.edu', $2, 'Sarah', 'Jenkins', 'ADMIN', '+1 555-0100', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150')
      RETURNING id;
    `, [schoolId, passwordHash]);
    await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [adminUser.rows[0].id, roleMap['ADMIN']]);

    // Teacher 1 (Math & Physics)
    const t1User = await client.query(`
      INSERT INTO users (school_id, email, password_hash, first_name, last_name, role, phone, avatar_url)
      VALUES ($1, 'teacher@eduflow.edu', $2, 'Robert', 'Hayes', 'TEACHER', '+1 555-0101', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150')
      RETURNING id;
    `, [schoolId, passwordHash]);
    await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [t1User.rows[0].id, roleMap['TEACHER']]);

    // Teacher 2 (English)
    const t2User = await client.query(`
      INSERT INTO users (school_id, email, password_hash, first_name, last_name, role, phone, avatar_url)
      VALUES ($1, 'clara@eduflow.edu', $2, 'Clara', 'Vance', 'TEACHER', '+1 555-0102', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150')
      RETURNING id;
    `, [schoolId, passwordHash]);
    await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [t2User.rows[0].id, roleMap['TEACHER']]);

    // Student 1 (Liam Carter)
    const s1User = await client.query(`
      INSERT INTO users (school_id, email, password_hash, first_name, last_name, role, phone, avatar_url)
      VALUES ($1, 'student@eduflow.edu', $2, 'Liam', 'Carter', 'STUDENT', '+1 555-0201', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150')
      RETURNING id;
    `, [schoolId, passwordHash]);
    await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [s1User.rows[0].id, roleMap['STUDENT']]);

    // Parent 1 (David Carter)
    const p1User = await client.query(`
      INSERT INTO users (school_id, email, password_hash, first_name, last_name, role, phone, avatar_url)
      VALUES ($1, 'parent@eduflow.edu', $2, 'David', 'Carter', 'PARENT', '+1 555-0301', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150')
      RETURNING id;
    `, [schoolId, passwordHash]);
    await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [p1User.rows[0].id, roleMap['PARENT']]);

    // 7. Classes & Sections
    console.log('🏛️ Creating Classes and Sections...');
    const class10 = await client.query(
      'INSERT INTO classes (school_id, name, grade_level) VALUES ($1, $2, $3) RETURNING id',
      [schoolId, 'Grade 10', 10]
    );
    const class9 = await client.query(
      'INSERT INTO classes (school_id, name, grade_level) VALUES ($1, $2, $3) RETURNING id',
      [schoolId, 'Grade 9', 9]
    );
    const class11 = await client.query(
      'INSERT INTO classes (school_id, name, grade_level) VALUES ($1, $2, $3) RETURNING id',
      [schoolId, 'Grade 11', 11]
    );

    const sec10A = await client.query(
      'INSERT INTO sections (class_id, name, room, capacity, class_teacher_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [class10.rows[0].id, 'A', 'Room 101', 35, t1User.rows[0].id]
    );
    const sec10B = await client.query(
      'INSERT INTO sections (class_id, name, room, capacity, class_teacher_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [class10.rows[0].id, 'B', 'Room 102', 35, t2User.rows[0].id]
    );
    const sec9A = await client.query(
      'INSERT INTO sections (class_id, name, room, capacity) VALUES ($1, $2, $3, $4) RETURNING id',
      [class9.rows[0].id, 'A', 'Room 201', 35]
    );

    // 8. Subjects
    console.log('📚 Creating Subjects...');
    const mathSub = await client.query(
      "INSERT INTO subjects (school_id, name, code, description) VALUES ($1, 'Mathematics', 'MATH-10', 'Advanced algebra, geometry & trigonometry') RETURNING id",
      [schoolId]
    );
    const physSub = await client.query(
      "INSERT INTO subjects (school_id, name, code, description) VALUES ($1, 'Physics', 'PHYS-10', 'Classical mechanics and energy dynamics') RETURNING id",
      [schoolId]
    );
    const engSub = await client.query(
      "INSERT INTO subjects (school_id, name, code, description) VALUES ($1, 'English Literature', 'ENG-10', 'World literature, analytical writing and rhetoric') RETURNING id",
      [schoolId]
    );
    const csSub = await client.query(
      "INSERT INTO subjects (school_id, name, code, description) VALUES ($1, 'Computer Science', 'CS-10', 'Algorithms, Python programming, and databases') RETURNING id",
      [schoolId]
    );

    // Link subjects to class
    for (const sub of [mathSub, physSub, engSub, csSub]) {
      await client.query(
        'INSERT INTO class_subjects (class_id, subject_id) VALUES ($1, $2)',
        [class10.rows[0].id, sub.rows[0].id]
      );
    }

    // 9. Teachers
    console.log('👨‍🏫 Creating Teacher Profiles...');
    const teacher1 = await client.query(`
      INSERT INTO teachers (user_id, school_id, employee_no, qualification, experience_years, specialization, joining_date)
      VALUES ($1, $2, 'EMP-1001', 'M.Sc. Mathematics, B.Ed', 8, 'Advanced Calculus & Mechanics', '2019-08-01')
      RETURNING id;
    `, [t1User.rows[0].id, schoolId]);

    const teacher2 = await client.query(`
      INSERT INTO teachers (user_id, school_id, employee_no, qualification, experience_years, specialization, joining_date)
      VALUES ($1, $2, 'EMP-1002', 'M.A. English Literature', 6, 'Modern Literature & Composition', '2021-01-15')
      RETURNING id;
    `, [t2User.rows[0].id, schoolId]);

    // Assignments
    await client.query(`
      INSERT INTO teacher_assignments (teacher_id, class_id, section_id, subject_id)
      VALUES 
        ($1, $2, $3, $4),
        ($1, $2, $3, $5),
        ($6, $2, $3, $7)
    `, [
      teacher1.rows[0].id, class10.rows[0].id, sec10A.rows[0].id, mathSub.rows[0].id,
      physSub.rows[0].id,
      teacher2.rows[0].id, engSub.rows[0].id
    ]);

    // 10. Students & Guardians
    console.log('🎒 Creating Students and Guardians...');
    // Guardian
    const guardian1 = await client.query(`
      INSERT INTO guardians (user_id, school_id, first_name, last_name, relationship, phone, email, occupation)
      VALUES ($1, $2, 'David', 'Carter', 'Father', '+1 555-0301', 'parent@eduflow.edu', 'Senior Software Architect')
      RETURNING id;
    `, [p1User.rows[0].id, schoolId]);

    // Student 1 (Liam Carter)
    const student1 = await client.query(`
      INSERT INTO students (user_id, school_id, admission_no, roll_no, first_name, last_name, gender, dob, blood_group, address, class_id, section_id, academic_year_id)
      VALUES ($1, $2, 'ADM-2026-001', '101', 'Liam', 'Carter', 'Male', '2010-04-12', 'O+', '742 Evergreen Terrace, Springfield', $3, $4, $5)
      RETURNING id;
    `, [s1User.rows[0].id, schoolId, class10.rows[0].id, sec10A.rows[0].id, ayId]);

    await client.query(`
      INSERT INTO student_guardians (student_id, guardian_id, is_primary)
      VALUES ($1, $2, TRUE)
    `, [student1.rows[0].id, guardian1.rows[0].id]);

    // Additional synthetic students for Class 10-A
    const demoStudents = [
      { adm: 'ADM-2026-002', roll: '102', first: 'Emma', last: 'Watson', gender: 'Female', dob: '2010-06-21', blood: 'A+' },
      { adm: 'ADM-2026-003', roll: '103', first: 'Noah', last: 'Smith', gender: 'Male', dob: '2010-02-14', blood: 'B+' },
      { adm: 'ADM-2026-004', roll: '104', first: 'Sophia', last: 'Miller', gender: 'Female', dob: '2010-09-08', blood: 'AB+' },
      { adm: 'ADM-2026-005', roll: '105', first: 'Lucas', last: 'Garcia', gender: 'Male', dob: '2010-11-30', blood: 'O-' },
      { adm: 'ADM-2026-006', roll: '106', first: 'Ava', last: 'Johnson', gender: 'Female', dob: '2010-01-25', blood: 'A-' },
      { adm: 'ADM-2026-007', roll: '107', first: 'Ethan', last: 'Brown', gender: 'Male', dob: '2010-07-19', blood: 'B-' },
      { adm: 'ADM-2026-008', roll: '108', first: 'Mia', last: 'Davis', gender: 'Female', dob: '2010-05-11', blood: 'O+' }
    ];

    const studentIds: string[] = [student1.rows[0].id];
    for (const s of demoStudents) {
      const res = await client.query(`
        INSERT INTO students (school_id, admission_no, roll_no, first_name, last_name, gender, dob, blood_group, address, class_id, section_id, academic_year_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, '456 Oak Avenue', $9, $10, $11)
        RETURNING id;
      `, [schoolId, s.adm, s.roll, s.first, s.last, s.gender, s.dob, s.blood, class10.rows[0].id, sec10A.rows[0].id, ayId]);
      studentIds.push(res.rows[0].id);
    }

    // 11. Attendance Records (Last 5 school days)
    console.log('📋 Creating Attendance History...');
    const dates = ['2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23', '2026-10-24'];
    for (const d of dates) {
      const session = await client.query(`
        INSERT INTO attendance_sessions (school_id, class_id, section_id, date, taken_by)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id;
      `, [schoolId, class10.rows[0].id, sec10A.rows[0].id, d, t1User.rows[0].id]);

      const sessId = session.rows[0].id;
      for (let i = 0; i < studentIds.length; i++) {
        const sId = studentIds[i];
        let status = 'PRESENT';
        if (i === 2 && d === '2026-10-22') status = 'ABSENT';
        else if (i === 4 && d === '2026-10-23') status = 'LATE';
        else if (i === 6 && d === '2026-10-24') status = 'LEAVE';

        await client.query(`
          INSERT INTO attendance_records (session_id, student_id, status)
          VALUES ($1, $2, $3)
        `, [sessId, sId, status]);
      }
    }

    // 12. Fees & Finance
    console.log('💳 Creating Fee Structure & Payments...');
    const feeTuition = await client.query(`
      INSERT INTO fee_heads (school_id, name, code, frequency, amount, description)
      VALUES ($1, 'Term 1 Tuition Fee', 'T1-TUIT', 'TERMLY', 1200.00, 'Comprehensive academic tuition for Term 1')
      RETURNING id;
    `, [schoolId]);

    const feeLab = await client.query(`
      INSERT INTO fee_heads (school_id, name, code, frequency, amount, description)
      VALUES ($1, 'Science & Computer Lab Fee', 'LAB-10', 'ANNUAL', 350.00, 'Consumables, high-speed fiber internet and equipment usage')
      RETURNING id;
    `, [schoolId]);

    const feeSports = await client.query(`
      INSERT INTO fee_heads (school_id, name, code, frequency, amount, description)
      VALUES ($1, 'Sports & Extracurriculars', 'SPORTS', 'ANNUAL', 150.00, 'Gymnasium, coaching and athletic tournaments')
      RETURNING id;
    `, [schoolId]);

    // Invoices for Liam Carter
    const inv1 = await client.query(`
      INSERT INTO student_invoices (school_id, invoice_no, student_id, fee_head_id, academic_year_id, amount, concession_amount, net_amount, paid_amount, balance_amount, due_date, status)
      VALUES ($1, 'INV-2026-0001', $2, $3, $4, 1200.00, 0.00, 1200.00, 800.00, 400.00, '2026-11-15', 'PARTIALLY_PAID')
      RETURNING id;
    `, [schoolId, student1.rows[0].id, feeTuition.rows[0].id, ayId]);

    const inv2 = await client.query(`
      INSERT INTO student_invoices (school_id, invoice_no, student_id, fee_head_id, academic_year_id, amount, concession_amount, net_amount, paid_amount, balance_amount, due_date, status)
      VALUES ($1, 'INV-2026-0002', $2, $3, $4, 350.00, 0.00, 350.00, 350.00, 0.00, '2026-09-30', 'PAID')
      RETURNING id;
    `, [schoolId, student1.rows[0].id, feeLab.rows[0].id, ayId]);

    // Payment & Receipts
    await client.query(`
      INSERT INTO payments (school_id, receipt_no, invoice_id, student_id, amount, payment_method, reference_no, remarks, received_by)
      VALUES 
        ($1, 'REC-2026-8801', $2, $3, 350.00, 'ONLINE', 'TXN_99812401', 'Annual lab fee paid via portal', $4),
        ($1, 'REC-2026-8802', $5, $3, 800.00, 'CASH', 'CHQ#440912', 'Partial term tuition fee installment', $4)
    `, [schoolId, inv2.rows[0].id, student1.rows[0].id, adminUser.rows[0].id, inv1.rows[0].id]);

    // Invoices for other demo students
    for (let i = 1; i < studentIds.length; i++) {
      const sId = studentIds[i];
      const status = i % 2 === 0 ? 'PAID' : 'PENDING';
      const paid = status === 'PAID' ? 1200.00 : 0.00;
      const bal = 1200.00 - paid;

      await client.query(`
        INSERT INTO student_invoices (school_id, invoice_no, student_id, fee_head_id, academic_year_id, amount, concession_amount, net_amount, paid_amount, balance_amount, due_date, status)
        VALUES ($1, $2, $3, $4, $5, 1200.00, 0.00, 1200.00, $6, $7, '2026-11-15', $8)
      `, [schoolId, `INV-2026-000${i + 2}`, sId, feeTuition.rows[0].id, ayId, paid, bal, status]);
    }

    // 13. Periods & Timetable
    console.log('⏰ Creating Schedule & Periods...');
    const periodData = [
      { num: 1, start: '08:30:00', end: '09:20:00', isBreak: false, name: 'Period 1' },
      { num: 2, start: '09:25:00', end: '10:15:00', isBreak: false, name: 'Period 2' },
      { num: 3, start: '10:15:00', end: '10:35:00', isBreak: true, name: 'Morning Break' },
      { num: 4, start: '10:35:00', end: '11:25:00', isBreak: false, name: 'Period 3' },
      { num: 5, start: '11:30:00', end: '12:20:00', isBreak: false, name: 'Period 4' },
      { num: 6, start: '12:20:00', end: '13:10:00', isBreak: true, name: 'Lunch Break' },
      { num: 7, start: '13:10:00', end: '14:00:00', isBreak: false, name: 'Period 5' }
    ];

    const periodMap: Record<number, string> = {};
    for (const p of periodData) {
      const pres = await client.query(`
        INSERT INTO periods (school_id, period_number, start_time, end_time, is_break, name)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id;
      `, [schoolId, p.num, p.start, p.end, p.isBreak, p.name]);
      periodMap[p.num] = pres.rows[0].id;
    }

    // Populate Grade 10-A Monday Timetable
    await client.query(`
      INSERT INTO timetable_entries (school_id, day_of_week, period_id, class_id, section_id, subject_id, teacher_id, room)
      VALUES 
        ($1, 1, $2, $3, $4, $5, $6, 'Room 101'),
        ($1, 1, $7, $3, $4, $8, $6, 'Physics Lab'),
        ($1, 1, $9, $3, $4, $10, $11, 'Room 101')
    `, [
      schoolId,
      periodMap[1], class10.rows[0].id, sec10A.rows[0].id, mathSub.rows[0].id, teacher1.rows[0].id,
      periodMap[2], physSub.rows[0].id,
      periodMap[4], engSub.rows[0].id, teacher2.rows[0].id
    ]);

    // 14. Assessments & Grading
    console.log('📝 Creating Assessments & Results...');
    await client.query(`
      INSERT INTO grading_scales (school_id, grade, min_percentage, max_percentage, grade_point, remarks)
      VALUES 
        ($1, 'A+', 90, 100, 4.0, 'Outstanding Distinction'),
        ($1, 'A', 80, 89.99, 3.5, 'Excellent Performance'),
        ($1, 'B', 70, 79.99, 3.0, 'Very Good'),
        ($1, 'C', 60, 69.99, 2.0, 'Satisfactory'),
        ($1, 'D', 50, 59.99, 1.0, 'Needs Improvement'),
        ($1, 'F', 0, 49.99, 0.0, 'Failed')
    `, [schoolId]);

    const exam1 = await client.query(`
      INSERT INTO assessments (school_id, title, type, class_id, section_id, subject_id, exam_date, duration_minutes, total_marks, passing_marks, status)
      VALUES ($1, 'Term 1 Mid-Term Mathematics Assessment', 'MIDTERM', $2, $3, $4, '2026-10-15', 90, 100.00, 40.00, 'PUBLISHED')
      RETURNING id;
    `, [schoolId, class10.rows[0].id, sec10A.rows[0].id, mathSub.rows[0].id]);

    const exam2 = await client.query(`
      INSERT INTO assessments (school_id, title, type, class_id, section_id, subject_id, exam_date, duration_minutes, total_marks, passing_marks, status)
      VALUES ($1, 'Physics Lab Practical Test 1', 'UNIT_TEST', $2, $3, $4, '2026-11-05', 60, 50.00, 20.00, 'DRAFT')
      RETURNING id;
    `, [schoolId, class10.rows[0].id, sec10A.rows[0].id, physSub.rows[0].id]);

    // Results for published exam
    const scores = [92, 88, 76, 95, 68, 81, 74, 85];
    for (let i = 0; i < studentIds.length; i++) {
      const score = scores[i] || 75;
      const pct = score;
      const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : 'C';
      await client.query(`
        INSERT INTO student_results (assessment_id, student_id, marks_obtained, percentage, grade, is_passed, remarks)
        VALUES ($1, $2, $3, $4, $5, TRUE, 'Consistent problem solving and logical analysis.')
      `, [exam1.rows[0].id, studentIds[i], score, pct, grade]);
    }

    // 15. Homework & Study Materials
    console.log('📖 Creating Homework & Study Materials...');
    await client.query(`
      INSERT INTO homeworks (school_id, class_id, section_id, subject_id, teacher_id, title, description, due_date)
      VALUES 
        ($1, $2, $3, $4, $5, 'Quadratic Equations & Complex Roots Worksheet', 'Solve exercises 4.1 to 4.5 in Section B. Show all algebraic steps clearly.', '2026-10-30'),
        ($1, $2, $3, $6, $5, 'Kinematics and Uniform Acceleration Lab Writeup', 'Compile graphs and final error margin calculations for the cart velocity experiment.', '2026-11-02')
    `, [schoolId, class10.rows[0].id, sec10A.rows[0].id, mathSub.rows[0].id, teacher1.rows[0].id, physSub.rows[0].id]);

    await client.query(`
      INSERT INTO study_materials (school_id, class_id, subject_id, uploaded_by, title, description, category, file_url, file_type, file_size_kb)
      VALUES 
        ($1, $2, $3, $4, 'Calculus & Algebra Formula Handbook 2026', 'Complete formula quick reference guide for Grade 10 Mathematics', 'NOTES', '/materials/math_handbook.pdf', 'pdf', 2450),
        ($1, $2, $5, $4, 'Newtonian Mechanics Lab Manual & Guidelines', 'Safety protocols and experimental setups for high school physics labs', 'WORKSHEET', '/materials/physics_manual.pdf', 'pdf', 1890)
    `, [schoolId, class10.rows[0].id, mathSub.rows[0].id, t1User.rows[0].id, physSub.rows[0].id]);

    // 16. Notices & Calendar Events
    console.log('📢 Creating Notices & Events...');
    await client.query(`
      INSERT INTO notices (school_id, title, content, target, published_by, is_pinned)
      VALUES 
        ($1, 'Annual Science & Innovation Fair 2026', 'All middle and high school students are invited to submit their STEM project abstracts by November 10th. Mentorship workshops will commence next Monday in the Auditorium.', 'ALL', $2, TRUE),
        ($1, 'Parent-Teacher Academic Review Meeting', 'Term 1 comprehensive progress reviews will be held on Friday, November 6th from 09:00 to 14:00. Time slot bookings are available through the portal.', 'PARENTS', $2, TRUE),
        ($1, 'Grade 10 Mathematics Olympiad Practice Camp', 'Special coaching sessions for registered students every Tuesday and Thursday at 15:30 in Room 101.', 'STUDENTS', $2, FALSE)
    `, [schoolId, adminUser.rows[0].id]);

    await client.query(`
      INSERT INTO calendar_events (school_id, title, description, start_date, end_date, category)
      VALUES 
        ($1, 'Mid-Term Examinations Term 1', 'Formal written assessments across all subjects for grades 9-12', '2026-11-16', '2026-11-20', 'EXAM'),
        ($1, 'Oakridge Annual Athletic Meet', 'Inter-house track and field championship at the sports arena', '2026-11-28', '2026-11-28', 'SPORTS'),
        ($1, 'Winter Academic Recess', 'School campus closed for winter holidays', '2026-12-21', '2027-01-04', 'HOLIDAY')
    `, [schoolId]);

    // 17. Conversations & Messages
    console.log('💬 Creating Real-Time Chat Channels...');
    const conv = await client.query(`
      INSERT INTO conversations (school_id, title, is_group)
      VALUES ($1, 'Grade 10 Academic Coordination', TRUE)
      RETURNING id;
    `, [schoolId]);

    await client.query(`
      INSERT INTO conversation_members (conversation_id, user_id)
      VALUES 
        ($1, $2),
        ($1, $3),
        ($1, $4)
    `, [conv.rows[0].id, adminUser.rows[0].id, t1User.rows[0].id, p1User.rows[0].id]);

    await client.query(`
      INSERT INTO messages (conversation_id, sender_id, content, created_at)
      VALUES 
        ($1, $2, 'Welcome to the Grade 10 academic communication channel. Please post any questions here.', NOW() - INTERVAL '2 days'),
        ($1, $3, 'Mathematics and Physics assignment deadlines for next week have been posted on the portal.', NOW() - INTERVAL '1 day'),
        ($1, $4, 'Thank you Mr. Hayes. Liam is reviewing the quadratic equations worksheet tonight.', NOW() - INTERVAL '3 hours')
    `, [conv.rows[0].id, adminUser.rows[0].id, t1User.rows[0].id, p1User.rows[0].id]);

    await client.query('COMMIT');
    console.log('✨ EduFlow synthetic database seed finished successfully!');
    console.log('🔑 Login Credentials:');
    console.log('   Admin:   admin@eduflow.edu  / Password@123');
    console.log('   Teacher: teacher@eduflow.edu / Password@123');
    console.log('   Student: student@eduflow.edu / Password@123');
    console.log('   Parent:  parent@eduflow.edu  / Password@123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Database seed error:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
