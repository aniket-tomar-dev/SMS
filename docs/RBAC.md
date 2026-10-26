# EduFlow — Role-Based Access Control (RBAC) Specification

EduFlow enforces role-based and granular permission checks at both the API and database layers.

## System Roles & Capabilities

| Role | Description | Primary Permissions |
| :--- | :--- | :--- |
| **Admin** | School Administrator / Principal | Superuser access to all school data, finances, settings, audit trails, and reporting. |
| **Teacher** | Faculty Member | Mark class attendance, manage homework, grade exams, publish results, access AI quiz generator. |
| **Student** | Enrolled Student | View personal attendance, class schedule, homework, study library, published results, AI tutor. |
| **Parent** | Guardian | View linked children's attendance, published exam grades, fee balances, and printable receipts. |

## Permission Registry
- `student.read`: View student profiles and rosters.
- `student.create`: Enroll new student records.
- `student.edit`: Modify student details.
- `teacher.manage`: Manage teachers and assignments.
- `attendance.mark`: Record and edit daily class attendance.
- `attendance.read`: View daily and aggregate attendance statistics.
- `fee.read`: View fee schedules, invoices, and balances.
- `fee.collect`: Record financial transactions and issue official receipts.
- `exam.manage`: Create evaluations and record student marks.
- `exam.publish`: Officially release examination results.
- `notice.create`: Publish institutional announcements.
- `ai.tools`: Access teacher & admin AI generation engines.
- `reports.export`: Download financial day books and audit spreadsheets.

## Demo Accounts
- **Admin**: `admin@eduflow.edu` / `Password@123`
- **Teacher**: `teacher@eduflow.edu` / `Password@123`
- **Student**: `student@eduflow.edu` / `Password@123`
- **Parent**: `parent@eduflow.edu` / `Password@123`
