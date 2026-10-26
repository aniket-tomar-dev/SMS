# EduFlow — REST API Reference

All protected endpoints require an `Authorization: Bearer <token>` header.

## 1. Authentication & Session
- `POST /api/v1/auth/login`: Authenticate with email and password.
- `POST /api/v1/auth/switch-demo`: Instantly switch demo roles (`ADMIN`, `TEACHER`, `STUDENT`, `PARENT`) during review.
- `GET /api/v1/auth/me`: Fetch current authenticated identity and permission set.

## 2. Dashboard
- `GET /api/v1/dashboard/summary`: Retrieve KPI metrics, attendance trends, monthly finance trends, upcoming exams, fee defaulters, and activity feed.
- `GET /api/v1/dashboard/search?q=...`: Global search across students, teachers, and classes.

## 3. Students
- `GET /api/v1/students`: Paginated student directory with class and status filters.
- `POST /api/v1/students`: Enroll a new student and link primary guardian.
- `GET /api/v1/students/:id`: Detailed student profile with attendance, marks, invoices, and payments.
- `GET /api/v1/students/:id/ledger`: Financial statement ledger.

## 4. Attendance
- `GET /api/v1/attendance/session`: Class attendance sheet for a specific date.
- `POST /api/v1/attendance/mark`: Atomic transaction to upsert class attendance session and student records.

## 5. Fees & Finance
- `GET /api/v1/fees/heads`: List configured institutional fee heads.
- `GET /api/v1/fees/invoices`: List student fee obligations and payment statuses.
- `POST /api/v1/fees/payments`: Record partial or full payment, update balance, and issue official receipt.
- `GET /api/v1/fees/receipts/:id`: Official printable receipt data.
- `GET /api/v1/fees/defaulters`: List students with outstanding fee balances.

## 6. Assessments & Grades
- `GET /api/v1/assessments`: Scheduled tests, quizzes, and exams.
- `POST /api/v1/assessments`: Create new evaluation (Draft status).
- `GET /api/v1/assessments/:id/results`: Marks roster for an assessment.
- `POST /api/v1/assessments/:id/marks`: Save student marks with automated grade/percentage derivation.
- `POST /api/v1/assessments/:id/publish`: Publish examination results for students and guardians.
- `GET /api/v1/assessments/report-card/:studentId`: Official academic report card.

## 7. AI Assistant
- `POST /api/v1/ai/quiz-generate`: Generate multi-question pedagogical quizzes with answer keys.
- `POST /api/v1/ai/tutor-help`: Socratic concept breakdown and step-by-step homework guidance.
- `POST /api/v1/ai/notice-generate`: Produce formatted administrative circulars.
- `POST /api/v1/ai/analytics-insights`: Safe server-side query insights on attendance, performance, and fee recovery.
