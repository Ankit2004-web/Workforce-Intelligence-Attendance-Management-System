# WFIMS Master Project Knowledge Handbook

| | |
|---|---|
| Project | Workforce Intelligence Attendance Management System (WFIMS) |
| Document | Internal master handbook, Volume 0 |
| Version | 1.0 |
| Date | 29 December 2026 |
| Evidence | This repository on branch `main`, commit `03a5b3e`, plus the files present in the working tree |
| Author recorded in Git | Two display names, one email address. See Identity below. |

This handbook explains the project from the code that is actually in the repository. Older documents in the repo disagree with the code in several places. Where they disagree, this handbook follows the code and says so.

There are two document sets:

- **Document A** (this folder, volumes A1–A5) is the internal technical handbook. Keep it inside the company environment.
- **Document B** (`B-Career-Interview-Handbook.md`) is a sanitized career handbook. It omits host names, passwords, tokens, and private API details.

No application source code was changed to produce these files.

## How to read it

| If you need… | Read |
|---|---|
| What the product is, who uses it, and how each module behaves | `A1-Project-Business-and-Functions.md` |
| Architecture, technologies, database, deployment | `A2-Architecture-Technology-and-Data.md` |
| How a click becomes a database row, and the API list | `A3-Workflows-and-APIs.md` |
| What Git attributes to you, bugs, percentages, learning | `A4-Contributions-Impact-and-Learning.md` |
| Every file path found in the tree | `A5-File-Inventory.md` |
| Interview, resume, and a 30-minute revision | `B-Career-Interview-Handbook.md` |

## Identity (Phase 2)

Git on this clone has **no other authors**.

| Display name | Email | Commits | Date range |
|---|---|---|---|
| Biswas, Ankit | Ankit.Biswas@nmrk.com | 1 (`c955b71`, “Initial commit”) | 30 June 2026 |
| Ankit Biswas | Ankit.Biswas@nmrk.com | 15 | 24 December 2026 – 29 December 2026 |

The email address is the same. This handbook treats the two display names as one person **because the email is identical**. That is an assumption about the display names, not a second person. If that email is not yours, do not use the contribution chapters.

Other facts Git does **not** contain:

- Internship start date
- Internship end date
- A ticket system (no Jira or Azure Boards IDs in commits)
- Pull requests (this clone has only `main` and `origin/main`)
- A second developer

GitHub remote: `Ankit2004-web/Workforce-Intelligence-Attendance-Management-System`. The GitHub username is the remote owner. It is not, by itself, proof of every line inside the first commit.

## What the history actually is

1. **30 June 2026 — `c955b71`.** One snapshot that adds the application: React frontend, .NET API, SQL Server scripts, CI files, and `PROJECT_KNOWLEDGE_BASE.md`. Git attributes that snapshot to “Biswas, Ankit”. Git cannot show which of those lines were typed by hand, generated, or copied before the first commit.
2. **24–29 December 2026 — 15 commits.** These diffs are small enough to explain one by one. They add cloud hosting, Google and Microsoft sign-in, PostgreSQL compatibility, and the fixes described in volume A4.

Do not describe “100% of commits” as “I built 100% of the business value.” It only means every recorded commit uses this email.

## Documents that are out of date

| Document | What it says | What the code does |
|---|---|---|
| Root `README.md` | Empty Azure DevOps template | Not a product description |
| `backend/ARCHITECTURE.md` | ASP.NET Core 8, several projects under `src/`, schema `wf` | .NET 10, one project at `backend/AttendanceSystem`, schema `dbo` |
| `database/README.md` | 33 tables, schema `wf` | `02_Schema_Tables.sql` creates 35 tables in `dbo` |
| `docs/BUSINESS_RULES.md` | Employee menu hides Notifications and Shifts | `roleAccess.js` shows both to employees |
| `docs/BUSINESS_RULES.md` | Portal URLs `/admin/login` and the others are the login screens | `AppRoutes.jsx` redirects those four URLs to `/login`. `RoleLoginPage.jsx` still exists and is not mounted |
| `docs/BUSINESS_RULES.md` | Leave limits are not hardcoded | `CompanyLeavePolicy.cs` hardcodes accrual numbers. The database also stores a published policy |
| `docs/BUSINESS_RULES.md` | Employment types include Part-Time, Contract, Consultant | SQL check allows Intern, Full-Time, Contractor. The API parser still accepts some older labels and maps them |
| `docs/BUSINESS_RULES.md` | Shift is only a field on the employee | The API and UI also have shift templates, assignments, a calendar, and an assignment page |

## Coverage

Formula: documented ÷ discovered × 100. “Discovered” means counted in this pass. “Documented” means explained well enough to revise from, not merely named.

| Category | Discovered | Documented | Coverage | What is missing |
|---|---|---|---|---|
| Top-level product areas (frontend, backend, database, docs, CI, deploy) | 6 | 6 | 100% | — |
| Functional modules in the running UI | 10 | 10 | 100% | Button-level permission matrix is summarized, not every button |
| HTTP controllers | 16 | 16 | 100% | Request JSON samples are shapes, not captured traffic |
| Major workflows traced end to end | 8 | 8 | 100% | Bulk import and report chart math are summarized |
| Meaningful source files named | 931 paths in A5, including some build leftovers | 931 named; deep 32-field write-ups for entry points, controllers, services, and pages | Naming 100%; deep write-up partial | A 32-field essay was not written for every CSS file, locale map, DTO, and migration line |
| Automated tests | 0 test projects | 0 | n/a | There is no test suite to document |
| Personal commits | 16 | 16 | 100% of this clone | No ticket IDs exist |
| Runtime performance measurements | 0 | 0 | n/a | No benchmark was run. Percentages of speed are marked not measurable |

Build leftovers inside the 931 (DLLs, PDB, EXE, BACPAC) are not source. Do not study them. Do not copy `.env` into notes; this handbook does not read it.

## Rules used while writing

Verified facts come from files and `git log`. Inferred reasons are labeled. Unavailable facts are labeled. No passwords, client secrets, or connection strings are copied here.
