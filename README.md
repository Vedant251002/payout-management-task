# Payout Management

**Pay suppliers safely, with a second pair of eyes on every payment.**

![Payout dashboard](docs/screenshots/02-payouts-ops.png)

## In plain English

Many businesses pay vendors from a spreadsheet and a bank login that one person controls. Mistakes and duplicate payments slip through, and nobody can say later who approved what.

This app gives a business a simple approval process for vendor payments:

1. **The operations team prepares a payment.** They pick the vendor, enter the amount, choose UPI, IMPS or NEFT, and add a note.
2. **They send it for approval.** Nothing is paid until someone in finance has looked at it.
3. **Finance approves or rejects it.** A rejection needs a reason, so the team knows what to fix.
4. **Every step is recorded.** Each payment keeps a history of who created, sent, approved or rejected it, and when.

The dashboard shows at a glance how much money is waiting for approval, approved, in draft or rejected.

**Who it is for:** small and mid-sized companies, agencies and finance teams that pay many vendors and want clear control and a record of every decision.

## See it in action

The operations user creates and submits a payment, then the finance user approves it:

![Create, submit and approve a payment](docs/screenshots/demo.gif)

| Finance reviews a payment | A rejected payment keeps its reason and history |
|---|---|
| ![Approval screen](docs/screenshots/03-approval-finance.png) | ![Rejected payment with history](docs/screenshots/05-rejected-audit.png) |

| Vendor list | Sign in |
|---|---|
| ![Vendors](docs/screenshots/04-vendors.png) | ![Sign in](docs/screenshots/01-login.png) |

## What it does

- Two roles with different permissions: operations prepares payments, finance approves them. The server enforces this, not just the screen.
- Vendor list with UPI ID or bank account details.
- Payments move through clear stages: Draft, Submitted, Approved or Rejected. Stages cannot be skipped.
- Filters by stage and vendor, and totals for each stage.
- A complete history on every payment.

---

## For developers

## Tech Stack

- **Frontend & Backend:** Next.js 14 (App Router + API Routes)
- **Database:** MongoDB Atlas
- **Auth:** JWT (bcrypt for password hashing)
- **Styling:** Tailwind CSS
- **Language:** TypeScript

## Quick Start (< 5 minutes)

### Prerequisites

- Node.js 18+
- MongoDB: either run it locally with Docker (`docker compose up -d`) or use a free MongoDB Atlas cluster

### 1. Clone & Install

```bash
git clone <repo-url>
cd payout-management-task
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

The example file points at the local Docker database. To use MongoDB Atlas instead, replace `MONGODB_URI` with your Atlas connection string, and set `JWT_SECRET` to a long random value.

### 3. Seed the Database

```bash
npm run seed
```

This creates:
- 2 users (an operations user and a finance approver)
- 6 sample vendors
- 12 sample payouts in every stage (draft, waiting, approved, rejected), each with its history

### 4. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Credentials

| Role    | Email              | Password |
|---------|-------------------|----------|
| OPS     | ops@demo.com      | ops123   |
| FINANCE | finance@demo.com  | fin123   |

## Features

- **Login** — JWT-based auth with server-side role enforcement
- **Vendors** — List and create vendors
- **Payouts** — Create, submit, approve/reject with proper status transitions
- **Filters** — Filter payouts by status and vendor
- **Audit Trail** — Full history of actions on each payout
- **RBAC** — OPS creates/submits, FINANCE approves/rejects (enforced server-side)

## API Endpoints

| Method | Endpoint                  | Description          | Access    |
|--------|--------------------------|----------------------|-----------|
| POST   | /api/auth/login          | Login                | Public    |
| GET    | /api/vendors             | List vendors         | Auth      |
| POST   | /api/vendors             | Create vendor        | Auth      |
| GET    | /api/payouts             | List payouts         | Auth      |
| POST   | /api/payouts             | Create payout        | OPS       |
| GET    | /api/payouts/:id         | Payout detail        | Auth      |
| POST   | /api/payouts/:id/submit  | Submit payout        | OPS       |
| POST   | /api/payouts/:id/approve | Approve payout       | FINANCE   |
| POST   | /api/payouts/:id/reject  | Reject payout        | FINANCE   |

## Assumptions

- Passwords are hashed with bcrypt (not stored in plain text)
- JWT tokens expire after 24 hours
- Only active vendors can receive payouts
- Status transitions are strictly enforced (no skipping states)
- Both roles can view all payouts, but actions are role-restricted
- Vendor creation is available to both roles

## Deployment

Deploy to Vercel:

```bash
npm i -g vercel
vercel
```

Set environment variables in Vercel dashboard:
- `MONGODB_URI`
- `JWT_SECRET`
