# IITR Cultural Council — Smart Asset Management & Resource Allocation Platform

A full-stack web platform that helps the **Cultural Council of IIT Roorkee** manage shared resources — DSLR cameras, lighting equipment, audio systems, costumes, stage props, recording gear, and event infrastructure — through a centralized system for inventory management, booking, approvals, issue/return tracking, and operational analytics.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Setup Instructions](#-setup-instructions)
- [Running the Application](#-running-the-application)
- [Default Seed Accounts](#-default-seed-accounts)
- [API Overview](#-api-overview)
- [Notes & Design Decisions](#-notes--design-decisions)

---

## 🎯 Project Overview

Organizations like the IITR Cultural Council manage a large pool of shared assets across multiple sections and events. Without a centralized system, this typically results in scheduling conflicts, underutilized resources, delayed returns, and a complete lack of operational visibility.

This platform replaces fragmented spreadsheets and manual registers with a single, role-based web application that lets:

- **Users (resource consumers)** browse available assets, raise booking requests, track their booking status, view their borrowing history, and receive notifications.
- **Administrators** manage the entire asset inventory, review and approve/reject booking requests, issue and receive assets, monitor overdue returns, log maintenance/health records, and view rich analytics dashboards.

---

## ✨ Features

### Core Features (Mandatory)

| Module | Description |
|---|---|
| 🔐 **Authentication** | Secure JWT-based registration & login with bcrypt password hashing, role-based access (`ADMIN` / `USER`), and protected sessions. |
| 📦 **Inventory Management** | Admins can add, edit, delete, and categorize assets; manage available quantities and asset status. |
| 🔍 **Asset Discovery & Booking** | Users can browse, search, and filter assets by category/status, view real-time availability, and raise booking requests for specific durations. Booking requests are validated against available inventory. |
| ✅ **Approval Workflow** | Admins can review, approve, or reject booking requests. Users can track the live status of every request they raise. |
| 🔄 **Issue & Return Management** | Full booking lifecycle — `PENDING → APPROVED → ISSUED → RETURNED`, with due-date tracking, automatic overdue detection, and inventory counts that update accurately at every stage. |
| 📊 **Analytics Dashboard** | Visual insights including most-utilized assets, utilization rates, active bookings, available inventory, and overdue returns — rendered as bar charts, pie charts, line graphs, and summary cards. |
| 🕓 **Borrowing History** | Users can view their own booking history and active bookings; admins can view system-wide activity across all users. |

### Bonus / Optional Features (Implemented)

| Module | Description |
|---|---|
| 🔔 **In-App Notifications** | Auto-generated notifications for booking approvals, rejections, issuance, and returns, with unread counts and mark-as-read functionality. |
| 📝 **Audit Logs** | Every significant action (asset CRUD, booking approvals/rejections, issue/return, maintenance updates) is logged with the responsible user, viewable in a paginated, filterable admin log. |
| 📱 **QR Code-Based Asset Operations** | Each asset gets a generated QR code. Admins can scan QR codes to instantly view asset details and perform issue/return operations. |
| 🛠️ **Asset Health & Maintenance Tracking** | Admins can log maintenance/damage records per asset; asset condition and status update automatically based on maintenance entries. |

> ✉️ **Note:** Email notifications were intentionally scoped out in favor of a robust in-app notification system (see [Design Decisions](#-notes--design-decisions)).

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 14](https://nextjs.org/) (App Router) — unified frontend + backend in a single codebase |
| **Language** | JavaScript (React 18) |
| **Database** | [MongoDB](https://www.mongodb.com/) (via official `mongodb` driver) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) + password hashing (`bcryptjs`) |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives) + [Tailwind CSS](https://tailwindcss.com/) |
| **Charts & Analytics** | [Recharts](https://recharts.org/) |
| **QR Codes** | `qrcode` (generation) + `html5-qrcode` (scanning) |
| **Forms & Validation** | `react-hook-form` + resolvers |

### Why this stack?
The platform uses Next.js's API routes (a single catch-all route under `app/api/[[...path]]/route.js`) to serve both the REST API and the React frontend from one deployable unit — simplifying development, deployment, and reducing operational overhead, while MongoDB's flexible document model fits well with evolving asset/booking schemas.

---

## 📁 Project Structure

```
.
├── app/
│   ├── api/[[...path]]/route.js   # Single catch-all REST API (auth, assets, bookings, etc.)
│   ├── admin/                      # Admin console (analytics, assets, bookings, scan, audit, maintenance, notifications)
│   ├── dashboard/                  # User dashboard (browse assets, book, my bookings, notifications)
│   ├── login/ , register/          # Auth pages
│   └── page.js                     # Landing page
├── components/
│   ├── shared/                     # Shared layout components (AppShell, Spinner, StatusBadge, Skeletons)
│   └── ui/                         # shadcn/ui component library
├── hooks/                           # Custom React hooks
├── lib/
│   └── seed.js                     # Database seeding script
├── .env.example                     # Sample environment configuration
├── tailwind.config.js
└── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string
- `npm` or `yarn`

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/Smart_asset_Management.git
cd Smart_asset_Management
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file and update the values as needed:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `MONGO_URL` | MongoDB connection string (e.g. `mongodb://localhost:27017`) |
| `DB_NAME` | Name of the database to use (e.g. `iitr_cultural_assets`) |
| `NEXT_PUBLIC_BASE_URL` | Base URL of the running app (e.g. `http://localhost:3000`) |
| `CORS_ORIGINS` | Allowed CORS origins (`*` for development) |
| `JWT_SECRET` | Secret key used to sign JWTs — **use a long, random string in production** |
| `NEXT_PUBLIC_APP_NAME` | Display name of the application |

### 4. Seed the Database

The app ships with a seed script that creates demo admins, users, assets, bookings, notifications, and maintenance records. Start the dev server first (step below), then hit the seed endpoint once:

```bash
curl -X POST http://localhost:3000/api/seed
```

This populates the database with:
- 2 admin accounts & 5 user accounts
- 18 sample assets across categories (cameras, lighting, audio, costumes, props, etc.)
- 24 sample bookings in various states
- Sample notifications and maintenance logs

---

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

The app will be available at **http://localhost:3000**.

### Production Build

```bash
npm run build
npm start
```

---

## 👤 Default Seed Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@iitr.ac.in` | `admin123` |
| User | `arjun@iitr.ac.in` | `user123` |

> ⚠️ These are demo credentials seeded for evaluation purposes only. Change/remove them before any real deployment.

---

## 🔌 API Overview

All API routes are served under `/api/` via a single catch-all Next.js route handler.

| Category | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| **Assets** | `GET /api/assets`, `GET /api/assets/:id`, `POST /api/assets`, `PUT /api/assets/:id`, `DELETE /api/assets/:id`, `GET /api/assets/:id/qr` |
| **Bookings** | `POST /api/bookings`, `GET /api/bookings`, `PUT /api/bookings/:id/approve`, `PUT /api/bookings/:id/reject`, `PUT /api/bookings/:id/issue`, `PUT /api/bookings/:id/return` |
| **Notifications** | `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` |
| **Analytics** | `GET /api/analytics` *(admin only)* — summary, status distribution, top assets, category utilization, monthly trends, overdue items, inventory |
| **Audit Logs** | `GET /api/audit` *(admin only, paginated, filterable by action)* |
| **Maintenance** | `POST /api/maintenance`, `GET /api/maintenance` |
| **Seed** | `POST /api/seed` |

Authenticated routes require an `Authorization: Bearer <token>` header, where `<token>` is obtained from `/api/auth/login` or `/api/auth/register`.

---

## 🧠 Notes & Design Decisions

- **Single full-stack codebase**: The frontend (Next.js App Router pages) and backend (REST API) live in the same project, simplifying deployment and avoiding cross-origin complexity in development.
- **Role-based access control**: All admin-only endpoints (asset CRUD, approvals, analytics, audit logs, maintenance) enforce `ADMIN` role checks server-side, returning `403` for unauthorized roles.
- **Inventory integrity**: `availableQuantity` is decremented on booking approval and restored on return, ensuring the system never allows over-booking beyond what's physically available.
- **Booking state machine**: Bookings move strictly through `PENDING → APPROVED → ISSUED → RETURNED` (or `REJECTED`/`OVERDUE`), with invalid transitions rejected (`400`).
- **In-app notifications over email**: To keep the system self-contained and avoid external SMTP dependencies during evaluation/demo, notifications are delivered in-app rather than via email.
- **QR codes**: Generated server-side (`qrcode`) per asset and scanned client-side (`html5-qrcode`) for quick issue/return at physical handover points.
- **Audit trail**: Every state-changing action (asset create/update/delete, booking approve/reject/issue/return, maintenance log) writes an audit entry with the acting user, enabling full accountability.

---

## 📄 License

This project was developed as part of a hackathon/team challenge for the Cultural Council of IIT Roorkee.