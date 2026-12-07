# Nourish

A web app for the Nourish food shelf: neighbor check-in, household enrollment,
volunteer hours, food rescues (donations) and inventory.
CISC 450 Database Design, course project.

## 🌐 Live site
**https://nourish-gules-nine.vercel.app**


**Stack:** Next.js 16 (React, TypeScript), Tailwind CSS, PostgreSQL on AWS RDS
(accessed with the `pg` library), zod for input validation.

> All records in the sample data are synthetic. No real Nourish data is used.

## Status

| Page | What it does |
|---|---|
| Dashboard | Households served this week, enrollments, pounds rescued, volunteer hours, weekly chart, renewals due |
| Check-in | Find a household by phone, name or proxy; enforce yearly enrollment and once-a-week visits |
| Households | Enroll, renew enrollment, edit contact, proxies and cultural preferences, visit history |
| Volunteers | Log hours by phone number, directory with totals, add volunteers |
| Rescues | Log a donation with several foods (inventory updates via the trigger), partner totals |
| Inventory | Pounds on hand per food, low-stock flags, stock-over-time sparklines |
| Foods & cultures | Link foods to cultures (used for check-in suggestions), add foods and cultures |

## Public kiosk vs. staff pages

| Who | Where | What they can do |
|---|---|---|
| Neighbors | `/welcome/neighbor` | Check in with their phone number (sees only first name + last initial) |
| Volunteers | `/welcome/volunteer` | Sign in with their phone number and log today's hours |
| Anyone | `/welcome/qr` | Print QR codes that open the two pages above on a phone |
| Staff | everything else | Requires `STAFF_PASSCODE` (sign in at `/login`) |

`proxy.ts` sends anyone without the staff cookie to `/login`, and every staff
Server Action re-checks the cookie itself. The kiosk reuses the same check-in
rules (yearly enrollment, once a week) as the staff check-in page.

## Run it locally

You need **Node.js 20+** and access to a Postgres database with the Nourish schema.

```bash
git clone https://github.com/parniansemsar/Nourish.git
cd Nourish
npm install
cp .env.example .env.local     # then put your DATABASE_URL in .env.local
npm run dev
```

Open http://localhost:3000.

### Database options

- **Shared AWS database:** put its connection string in `.env.local`
  (format shown in `.env.example`, keep `?sslmode=require`).
- **Your own local copy:** create an empty database, then run
  `db/create_db.sql`, add the phone constraint
  (`ALTER TABLE public."Neighbor" ADD CONSTRAINT unique_neighbor_phone UNIQUE (phone_no);`),
  then load `db/nourish_sample_data.sql` with `psql`. See the restore note below.

## How it's organised

```
app/                  Pages (one folder per page). actions.ts = server actions (form handlers)
components/           UI pieces (sidebar, cards, check-in panel)
lib/db.ts             Postgres connection pool (reads DATABASE_URL, server-only)
lib/data/             All SQL lives here (check-in.ts, households.ts, operations.ts)
lib/types.ts          TypeScript types that mirror the database tables
db/                   Schema, sample data and test-case SQL
```

The browser never talks to the database. Pages call **server actions**,
which validate input with zod and then call the SQL functions in `lib/data/`.
Every query uses `$1` parameters (no string concatenation), which prevents SQL injection.

## Check-in rules (enforced in `lib/data/check-in.ts`)

- A household is found by phone number, its name, or a proxy's name.
- It may visit only with an enrollment dated within the last year.
- It may visit once per calendar week (weeks start on Monday).
- `first_sign_in` is set automatically on a household's first visit.
- These rules are re-checked inside a transaction when saving, with the household
  row locked, so two volunteers clicking at once can't create a double visit.
- "Today" is computed by Postgres in the `America/Chicago` time zone.

## Proposed database fix: `db/migrations/001_fix_inventory_trigger.sql`

**Not applied automatically. Review with the team, then run it once in pgAdmin.**
The inventory trigger picks the latest balance by `date_time` only, and all seed rows
share one timestamp, so a new donation can start from an old balance (in testing,
10 lb of apples turned 40.5 lb into 35.5 lb instead of 50.5 lb). The migration breaks
ties with `inv_id` and also fixes the restore problem below.

## Restore note for `db/nourish_sample_data.sql`

The dump sets `search_path` to empty, but the inventory trigger function refers to
`"Inventory"` without the `public.` prefix, so loading the dump fails at the first
`Rescue_item` insert. Until the trigger is fixed, remove the
`SELECT pg_catalog.set_config('search_path', '', false);` line before loading.
The `\restrict` lines also require psql 18.

## Deploying

Planned: Vercel, with `DATABASE_URL` set in the project's environment variables.
The RDS security group must allow connections from outside AWS for this to work.
