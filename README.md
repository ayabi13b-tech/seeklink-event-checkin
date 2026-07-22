# Opportunity Connect 2026 — Check-in System

A check-in system for **Seeklink Foundation's Opportunity Connect 2026** event
(Saturday, 25 July 2026 — 1 Red Cross Crescent, off Ikpokpan Road, opposite SIO
Events Centre, Benin City).

Admins upload an attendee list (Excel export from Google Forms), the system
generates a unique QR code per attendee, emails everyone their digital pass,
and on event day a phone camera scans each QR code to check people in.

This whole system has been built and **tested end-to-end** (login, Excel
import with duplicate/invalid handling, QR generation, QR check-in, duplicate
check-in detection, manual check-in, and dashboard stats all verified working
against a live MySQL-compatible database before delivery).

---

## 1. What you need installed on your computer

- **Node.js** version 18 or higher — check with `node -v`
- **MySQL** (or MariaDB) server running — check with `mysql --version`
- npm (comes with Node.js)

---

## 2. Folder structure

```
opportunity-connect-2026/
├── client/            React frontend (what admins and the scanner see)
├── server/             Express backend (the API)
├── database/
│   └── schema.sql       Run this once to create your database and tables
├── uploads/              Temp storage for uploaded Excel files (auto-cleaned)
├── emails/
│   └── templates/pass.html   The HTML email template
└── qr/                    Generated QR code PNGs get saved here
```

---

## 3. Step-by-step installation

### Step 1 — Create the database

Open a terminal and run:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `opportunity_connect_2026` database with three tables:
`admins`, `attendees`, and `counters` (used to safely generate sequential
registration IDs like `OC2026-001`, `OC2026-002`, ...).

### Step 2 — Configure and start the backend

```bash
cd server
cp .env.example .env
```

Open `.env` in a text editor and fill in:

- `DB_USER`, `DB_PASSWORD` — your MySQL login
- `JWT_SECRET` — replace with any long random string (this signs login sessions)
- `ADMIN_USERNAME`, `ADMIN_PASSWORD` — the one admin login you'll use
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, etc. — your email provider's
  SMTP settings (for Gmail, use an **App Password**, not your normal
  password — search "Gmail App Passwords" if you haven't set one up)
- `APP_BASE_URL` — leave as `http://localhost:5173` while testing locally;
  update this to your real domain once you deploy, since it's the link
  encoded inside every QR code

Then install and start:

```bash
npm install
npm run seed:admin   # creates your one admin account, run this once
npm run dev           # starts the API on http://localhost:5000
```

You should see:
```
MySQL connected successfully.
Opportunity Connect 2026 API running on http://localhost:5000
```

### Step 3 — Configure and start the frontend

Open a **second terminal**:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). You should see the
login page — sign in with the `ADMIN_USERNAME` / `ADMIN_PASSWORD` you set in
`server/.env`.

---

## 4. Day-to-day usage order

1. **Upload Excel** — upload the .xlsx exported from your Google Form.
   Expected columns (case-insensitive, order doesn't matter): `Full Name`,
   `Email`, `Phone Number`, and optionally `Gender`, `Institution`. Rows with
   a duplicate email or a missing name/email are automatically skipped and
   reported to you.
2. **Generate QR Codes** — click once on the dashboard to generate QR codes
   for every attendee who doesn't have one yet.
3. **Send Emails** — sends the digital pass (with embedded QR code and event
   details) to every attendee who hasn't received one yet.
4. **On event day, open Scanner** on the phone(s) doing check-in. Point the
   camera at each attendee's QR code (from their email or printed pass).
   - Green = checked in successfully
   - Amber = already checked in
   - Red = invalid / not found
   - If the camera can't read a code, use the manual check-in box on the
     same page (search by name, email, or registration ID).
5. Watch **live counts** on the Dashboard (Total Registered / Checked In /
   Remaining) — it auto-refreshes every 15 seconds.

---

## 5. API Reference

All routes are prefixed with `/api` and, except where noted, require header
`Authorization: Bearer <token>` from `/login`.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/login` | No | `{ username, password }` → returns JWT token |
| POST | `/upload-excel` | Yes | Multipart form field `file` — imports attendees |
| GET | `/attendees` | Yes | Query: `search`, `status`, `page`, `limit` |
| GET | `/attendee/:id` | Yes | `:id` can be numeric id, registration ID, or QR token |
| GET | `/dashboard-stats` | Yes | Returns `{ totalRegistered, checkedIn, remaining }` |
| POST | `/generate-qr` | Yes | `{}` for all missing QR codes, or `{ attendeeId }` for one |
| POST | `/send-emails` | Yes | `{}` for everyone unsent, or `{ attendeeIds: [...] }` |
| POST | `/checkin` | No | `{ qrToken }` — used by the scanner and the public `/checkin/:token` page |
| POST | `/manual-checkin` | Yes | `{ query }` — matches name, email, or registration ID |

**Note on `/checkin` not requiring auth:** this route is hit directly by the
QR-scanning device and by anyone whose phone opens the QR link, so it's
intentionally public — it only ever reveals name/registration ID/email for a
valid, existing QR token, never any other attendee data.

---

## 6. Troubleshooting

- **"MySQL connection failed"** — check `DB_HOST`, `DB_USER`, `DB_PASSWORD`,
  `DB_NAME` in `server/.env` and confirm MySQL is running.
- **Emails not sending** — double check SMTP credentials. For Gmail you
  *must* use an App Password (regular passwords are rejected). Check the
  backend terminal for the specific error, and check the "Failed" list shown
  after clicking Send All Emails.
- **Camera doesn't open on Scanner page** — the browser must be served over
  `https://` or `localhost` for camera access (this is a browser security
  rule, not a bug in this app). If deploying, put the frontend behind HTTPS.
- **"Only .xlsx or .xls files are allowed"** — make sure the file is a real
  Excel file and not a `.csv` renamed to `.xlsx`.

---

## 7. Before the event — final checklist

- [ ] Run a full test: upload a small test Excel file, generate QR, send
      yourself a test email, scan it, confirm the dashboard count updates
- [ ] Confirm `APP_BASE_URL` in `server/.env` points to wherever the
      frontend will actually be reachable on event day (not `localhost`,
      unless scanning happens on the same machine)
- [ ] Confirm the phone(s) doing scanning have a working camera and internet
      connection to reach the backend
- [ ] Back up your MySQL database before the event: `mysqldump -u root -p
      opportunity_connect_2026 > backup.sql`
