<p align="center">
  <img src="frontend/public/logo.webp" alt="Workforce Intelligence logo" width="72" />
</p>

<h1 align="center">Workforce Intelligence</h1>
<h3 align="center">Attendance Management System</h3>

<p align="center">
  One place for attendance, leave, shifts, people, and approvals.<br/>
  Employees record the day. Managers and HR decide. Admins keep the rules.
</p>

<p align="center">
  <a href="https://wfims-web.onrender.com"><strong>Open the live app</strong></a>
  &nbsp;·&nbsp;
  <a href="https://wfims-api.onrender.com/health">API health</a>
  &nbsp;·&nbsp;
  <a href="document/WFIMS-Complete-Handbook.pdf">Project handbook (PDF)</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white" alt=".NET 10" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/PostgreSQL-cloud-336791?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/SQL%20Server-local-CC2927?logo=microsoftsqlserver&logoColor=white" alt="SQL Server" />
</p>

<p align="center">
  <img src="Login%20Demo.png" alt="Sign-in screen of Workforce Intelligence" width="860" />
</p>

<p align="center"><sub>Sign-in screen. The username box accepts a username or an email.</sub></p>

---

## What you can do

| | |
|---|---|
| **Attendance** | Check in, check out, breaks, history, and punch corrections |
| **Leave** | Apply, see a balance, and approve or reject requests |
| **Shifts** | Templates, assignments, and a month calendar that keeps going past year end |
| **People** | Add a user and an employee together. The directory count updates the same day |
| **Notifications** | Every active person is told when someone joins. Opening a message goes to the related page |
| **Access** | Four roles — Employee, Manager, HR, and Admin — with a permission matrix |
| **Reports** | Attendance, leave, and workforce views for manager, HR, and admin |
| **Sign-in** | Password, or Google and Microsoft when those apps allow the account |

The interface is available in English, Hindi, Bengali, Tamil, and Telugu.

## Impact

These figures come from the December fixes in this repository. Each percentage is a count divided by the count it belongs to. They are not page-speed or server-load benchmarks.

| Result | Figure | Before → after |
|---|---|---|
| Employee menu restored | **100%** | 0 of 7 modules → 7 of 7 |
| Leave total restored, December example | **100%** | 0 of 45 entitled days → 45 of 45 |
| People notified when someone is added | **100%** of active users | no rows → one notice per active user |
| Portal sign-in on a fresh cloud database | **4 of 4** roles | those accounts were missing → admin, HR, manager, and employee |
| Documented December defects closed | **9 of 9** | each group below was finished in its own commit |
| API startup outage | **cleared** | the process crashed on every PostgreSQL boot while seeding roles → it finishes startup |

The startup outage is the downtime item. The API could not stay up, so the site had no API. The clock time of that outage was not written down, so it is not shown as a percent of a month or a year.

What those nine closures were:

1. PostgreSQL rejected timestamps and the API died during startup.
2. An employee with no permission rows saw an empty menu.
3. A new cloud database had no portal accounts for the four roles.
4. Leave showed 0 available days when the balance row was missing.
5. The shift calendar showed zeros because nothing was assigned.
6. Admin and HR received 403 because the token carried the long role name.
7. Clicking a notification did not open its page.
8. A newly added person did not appear on the user and employee lists.
9. The employee count stayed on the old total after a person was added.

## How it is built

```mermaid
flowchart LR
  Browser["React app"] --> API["ASP.NET Core API"]
  API --> DB["SQL Server locally\nPostgreSQL on Render"]
  Browser --> Google["Google"]
  Browser --> Microsoft["Microsoft"]
```

A page calls `apiClient.js` with a Bearer token. A controller calls a service. The service uses Entity Framework. The response is `success`, `data`, `message`, and `errors`.

Authorization has two layers. Role checks look for Admin, HR, Manager, or Employee. Permission checks look for claims such as `employees:read`. Admin and HR pass permission checks. A manager can add people. An employee only sees modules the token grants.

| Layer | Choice |
|---|---|
| UI | React 19, React Router 7, Vite 8, Axios, Recharts |
| API | ASP.NET Core on .NET 10, EF Core 10, JWT, BCrypt, FluentValidation, MediatR |
| Local data | SQL Server, schema `dbo`, 35 tables |
| Cloud data | PostgreSQL. Startup creates the schema and seeds roles, portal users, leave, and shifts |
| Hosting | Render: `wfims-web`, `wfims-api`, `wfims-db` |

## Run it locally

Install the .NET 10 SDK (10.0.300 or a later feature band) and Node.js.

```powershell
cd backend/AttendanceSystem
dotnet run --urls http://localhost:5000
```

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

The site opens at [http://localhost:5173](http://localhost:5173) and calls [http://localhost:5000](http://localhost:5000). Swagger is at [http://localhost:5000/swagger](http://localhost:5000/swagger) in Development. Health is [http://localhost:5000/health](http://localhost:5000/health).

Set `VITE_API_BASE_URL` in `frontend/.env`. Point the API connection string at your local SQL Server. Do not commit `.env` or `appsettings.Local.json`.

The large SQL scripts in `database/` are for SQL Server. A fresh PostgreSQL database does not run that demo script. It seeds itself on startup.

## Repository map

```text
frontend/          React application
backend/           .NET API in AttendanceSystem/
database/          SQL Server schema and seed scripts
docs/handbook/     Written project handbook
document/          PDF and Word handbook, with charts
render.yaml        Render blueprint
```

| Path | What lives there |
|---|---|
| `frontend/src/pages` | Screens, one folder per module |
| `frontend/src/services` | API calls |
| `frontend/src/config/roleAccess.js` | Who may open a page |
| `backend/AttendanceSystem/Controllers` | HTTP endpoints |
| `backend/AttendanceSystem/Services` | Business rules |
| `backend/AttendanceSystem/Configuration` | PostgreSQL startup, seed, and year-to-year continuity |

## Cloud

[wfims-web.onrender.com](https://wfims-web.onrender.com) is the static site. [wfims-api.onrender.com](https://wfims-api.onrender.com) is the API. Free web services sleep after a period of inactivity, so the first open can take a minute. The free database is removed after the host’s free-plan window, so treat the cloud database as temporary.

Google and Microsoft sign-in also depend on the provider console: the redirect URL must be saved, and a Google app that is still in testing only allows listed test users.

## Read the project in one file

`document/WFIMS-Complete-Handbook.pdf` is the long guide: what the product does, how the pieces connect, the charts from this repository, and each function. The same content is in `document/WFIMS-Complete-Handbook.docx`. The source notes are in `docs/handbook/`.

## Author

[Ankit Biswas](https://github.com/Ankit2004-web)
