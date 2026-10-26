# EduFlow — System Architecture Document

## Overview
EduFlow is built as a **TypeScript modular monolith** structured with npm workspaces:
- `apps/web`: React 18 frontend with Vite, Tailwind CSS, Lucide React, and Recharts.
- `apps/api`: Express.js backend with native PostgreSQL (`pg`), Zod validation, JWT authentication, and Socket.IO for real-time messaging.
- `packages/shared-types`: Shared TypeScript schemas, enums, DTOs, and interface contracts.
- `docs/`: PRD, Architecture, Database schema, API reference, and RBAC documentation.

## Architecture Diagram

```
+--------------------------------------------------------------------------+
|                        EduFlow Monorepo Workspace                        |
+--------------------------------------------------------------------------+
                                     |
       +-----------------------------+-----------------------------+
       |                                                           |
       v                                                           v
+-----------------------------+             +-------------------------------+
|    apps/web (Frontend)      |             |      apps/api (Backend)       |
|  - React 18 + Vite          |   HTTP/WS   |  - Express.js + TypeScript    |
|  - Tailwind CSS + Warm UI   | ----------> |  - Zod Request Validation     |
|  - Lucide Icons + Recharts  |             |  - JWT Session Auth + RBAC    |
|  - Instant Role Switcher    | <---------- |  - Socket.IO Messaging Engine |
+-----------------------------+             |  - AI Assistant Service       |
                                            +-------------------------------+
                                                           |
                                                           v
                                            +-------------------------------+
                                            |     PostgreSQL 18 Database    |
                                            |  - Relational Integrity (FKs) |
                                            |  - Atomic Transactions       |
                                            |  - Audit Logging              |
                                            +-------------------------------+
```

## Security & Data Privacy
- **Strict Server-Side Enforcement**: Role-based access control and record-level permissions are checked at the API layer.
- **Transactional Finance**: Fee recording uses atomic database transactions (`BEGIN ... COMMIT`) with row-level locks to prevent race conditions and balance discrepancies.
- **Safe AI Execution**: AI query endpoints call allowlisted, parameterized database query functions without evaluating arbitrary client-provided SQL strings.
- **Password Hashing**: Passwords stored using bcrypt with salt rounds.
