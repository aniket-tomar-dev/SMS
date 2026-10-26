# EduFlow — Database Schema & Data Dictionary

The EduFlow PostgreSQL database (`eduflow`) enforces strict relational integrity, check constraints, unique indexes, and audit trails.

## Core Entity Relationships

- **Schools & Academic Structure**:
  - `schools`: Core educational institution profiles.
  - `academic_years`: Tracks annual academic terms, marking `is_current`.
  - `classes` & `sections`: Manages grade levels and classrooms (`UNIQUE (class_id, name)`).
  - `subjects` & `class_subjects`: Curricular assignments per grade level.

- **Identity & RBAC**:
  - `users`: Base identity records with bcrypt password hashes.
  - `roles`: `ADMIN`, `TEACHER`, `STUDENT`, `PARENT`.
  - `permissions` & `role_permissions`: Granular capability flags (e.g. `attendance.mark`, `fee.collect`).
  - `teachers`: Faculty profile, experience, qualifications, and class assignments.
  - `guardians`: Parent/guardian profiles with student linkage (`student_guardians`).
  - `students`: Central student record with admission number and class assignment.

- **Attendance**:
  - `attendance_sessions`: Daily class attendance instance (`UNIQUE (class_id, section_id, date)`).
  - `attendance_records`: Student status (`PRESENT`, `ABSENT`, `LATE`, `LEAVE`) with `UNIQUE (session_id, student_id)` to guarantee duplicate prevention.

- **Finance**:
  - `fee_heads`: Institutional fees (Tuition, Lab, Sports).
  - `student_invoices`: Invoices tracking `amount`, `concession_amount`, `paid_amount`, `balance_amount`, and `status`.
  - `payments`: Immutable payment ledger with auto-generated receipt numbers (`REC-YYYY-XXXX`).

- **Academic Evaluation**:
  - `assessments`: Scheduled tests, quizzes, and exams (`DRAFT` vs `PUBLISHED`).
  - `student_results`: Individual student marks, percentages, letter grades, and pass/fail status.
  - `grading_scales`: Configurable score boundaries (`A+` to `F`).

- **Collaboration & Auditing**:
  - `conversations` & `messages`: Real-time chat history.
  - `audit_logs`: Immutable trail of administrative and financial operations.
