# Sweety

A blood glucose diary built with React, TypeScript, Express and PostgreSQL. Select a report date to see that day’s readings, the month so far and the full previous month.

![Sweety dashboard with three readings and an open dinner slot](screenshots/dashboard.png)

## Run locally

Use Node.js 24, npm and a running PostgreSQL instance. The commands below use PowerShell. On macOS or Linux use `cp` in place of `Copy-Item`.

### 1. Create the database

Run this once in pgAdmin’s Query Tool while connected to the default postgres database, or in psql.

```sql
CREATE DATABASE sweety;
```

### 2. Start the API

From the repository root, run the following commands.

```powershell
cd Server
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value after `JWT_SECRET=` in `Server/.env`. Update `DATABASE_URL` with your PostgreSQL username, password, host, port and database. URL-encode special characters in the password. Keep the .env file private.

```powershell
npm run setup
npm run seed
npm run dev
```

Setup creates the tables if missing. The optional seed creates a local demo account with synthetic readings over 61 days. Running it again leaves the existing account and readings alone. Use **demo@example.com** and **SweetyDemo123** to log in. Only seed a local demo database.

The API listens on http://localhost:5000 by default.

### 3. Start the client

Open a second terminal at the repository root.

```powershell
cd Frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173. If you change either port, update the corresponding URL in the other project’s .env and restart both servers.

### 4. Check the app

In Server, run `npm test` after setup. The integration tests start Express on a temporary port, create accounts with random email addresses and delete those accounts afterward. Use a local test database. Run `npm run build` to compile the server and `npm start` to run the compiled API.

In Frontend, run `npm run lint` and `npm run build` to check and bundle the client.

## Using the diary

Sign up with a name, email and a password of at least eight characters. After signing in, choose a date, slot and whole number from 40 to 600 mg/dl. The form starts on the first available slot. Edit can also move a reading to another date. Delete asks for confirmation.

[See the edit screen](screenshots/edit.png)

## API

Signup and login return a token. Send it as `Authorization: Bearer <token>` on all reading and report requests.

| Method | Path | Input |
| --- | --- | --- |
| POST | /auth/signup | name, email, password |
| POST | /auth/login | email, password, optional rememberMe |
| GET | /readings?page=1&limit=20 | Newest day first, up to 100 per page |
| POST | /readings | date, slot, value |
| PUT | /readings/:id | date, slot, value |
| DELETE | /readings/:id | Reading ID in path |
| GET | /reports?date=2026-10-15 | Daily readings and all three summaries |

Dates use YYYY-MM-DD. Slots 1 to 4 represent morning (fasting), after breakfast, after lunch and after dinner, in that order. Both slot and value are JSON numbers.

## Notes

- Today follows India time. Dates are stored as PostgreSQL DATE values so a reading stays on the day selected.
- A database constraint allows only slots 1–4. A unique key on user, date and slot prevents duplicates even if two requests arrive together. These rules also cap each day at four readings.
- For 15 October the reports cover 15 October, 1–15 October and 1–30 September. Averages weight each reading equally and display one decimal place. Empty periods show a message.
- The app uses a bearer token for eight hours in session storage. Remember me uses local storage for seven days. Logging out clears the browser copy. For a production deployment I would add revocable sessions with secure HTTP-only cookies, login rate limits and a time zone setting per account.
- With more time I would add automated browser tests for the form and a trend chart by slot.
