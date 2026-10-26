# EduFlow — School Management System

> **A cohesive, locally runnable school management application featuring secure role-specific workflows, reliable PostgreSQL-backed business logic, real-time messaging, AI assistant tools, and a warm, modern UI design.**

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18+ or v22+)
- PostgreSQL 18 (Running locally on `localhost:5432`)

### 2. Installation
```bash
# Install all dependencies across monorepo workspaces
npm install

# Build shared types package
npm run build -w @eduflow/shared-types
```

### 3. Database Setup & Seeding
```bash
# Run schema migrations (creates all PostgreSQL tables, indexes, constraints)
npm run db:migrate

# Seed synthetic school dataset (Oakridge International Academy)
npm run db:seed
```

### 4. Run Development Servers
```bash
# Run both Backend API (port 4000) and Web Frontend (port 5173) concurrently:
npm run dev
```

- **Frontend Application**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:4000](http://localhost:4000)
- **API Health Check**: [http://localhost:4000/api/health](http://localhost:4000/api/health)

---

## 👥 Demo Login Credentials

You can log in manually or use the **Quick Role Switcher** dropdown in the top header:

| Role | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@eduflow.edu` | `Password@123` | Full control, financial collections, reporting, circulars |
| **Teacher** | `teacher@eduflow.edu` | `Password@123` | Mark attendance, grade assessments, assign homework, AI quiz |
| **Student** | `student@eduflow.edu` | `Password@123` | View attendance, timetable, results, homework, AI tutor |
| **Parent** | `parent@eduflow.edu` | `Password@123` | Track child attendance, fee obligations, printable receipts |

---

## 📁 Monorepo Structure

```text
eduflow/
├── apps/
│   ├── web/               # React 18 + Vite + Tailwind CSS + Recharts + Lucide
│   └── api/               # Express.js + PostgreSQL + Zod + Socket.IO + JWT
├── packages/
│   └── shared-types/      # Shared TypeScript DTOs, enums, and API interfaces
├── docs/
│   ├── PRD.md             # Product Requirements Document
│   ├── ARCHITECTURE.md    # System Architecture Specification
│   ├── DATABASE.md        # PostgreSQL Schema & Data Dictionary
│   ├── API.md             # Complete REST API Reference
│   └── RBAC.md            # Role-Based Access Control Spec
└── package.json           # Root npm workspaces configuration
```

---

## 🧪 Automated Testing
```bash
npm test
```
All unit and business calculation tests (fee balance reconciliation, grading scale evaluation, permission evaluation) pass cleanly.
