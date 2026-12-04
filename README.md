# Makina SaaS — Multi-Tenant Invoicing, Receipts & Sales Reports

Production-ready multi-company SaaS. Each company gets an isolated workspace (tenant ID enforced in backend + PostgreSQL RLS).

## Quick start (no Postgres needed)
```bash
npm install
npm run setup   # migrate (SQLite) + seed super admin + 2 demo companies
npm start       # http://localhost:3000
```
Demo logins: `ownerA@makina.co.ke / Password123!` (Makina Travel Point Ltd), `ownerB@makina.co.ke / Password123!` (Makina Connect), super admin `admin@makina.co.ke / Makina2026!`.

## Production (PostgreSQL)
```bash
docker compose up --build
# or manually:
DATABASE_URL=postgres://user:pass@host:5432/makina npm start
```
Schema in `src/migrate.js` includes `ENABLE ROW LEVEL SECURITY` + tenant policies on customers/invoices/payments/receipts/expenses. App-level checks (`company_id` scoping on every query) are the primary enforcement; RLS is defense-in-depth.

## API summary
- `POST /api/auth/register-company`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET|PUT /api/companies/:id`, `GET|POST /api/companies/:id/customers`, `GET /api/companies/:id/team`, `POST /api/companies/:id/team/invite`
- `GET|POST /api/invoices` (headers `X-Company-Id`), `GET|PUT /api/invoices/:id`, `POST /api/invoices/:id/cancel`, `GET /api/invoices/:id/pdf`
- `GET|POST /api/payments`, `GET /api/payments/receipts`, `POST /api/payments/:id/reverse`, `GET /api/payments/receipts/:id/pdf`
- `GET|POST /api/expenses`, `GET /api/sales?from&to&format=json|csv|excel`, `GET /api/customers/:id/statement`
- `GET /api/admin/overview`, `PUT /api/admin/companies/:id/status|plan`, `GET /api/admin/tickets`

## Acceptance tests
```bash
npm test   # spins server, tests 2-company isolation, partial payments, PDFs, reports, RBAC
```

## Still needs external credentials (optional)
- SMTP for real email verification/password emails (currently tokens are logged + returned; verification link works without SMTP).
- Subscription payments (M-Pesa Daraja / Stripe) — architecture ready (`subscriptions` table, plans, trial), not charged.
- S3/object storage for logo uploads (currently logo URL field).
- Automated backups: enable `pg_dump` cron / managed Postgres PITR in production.
