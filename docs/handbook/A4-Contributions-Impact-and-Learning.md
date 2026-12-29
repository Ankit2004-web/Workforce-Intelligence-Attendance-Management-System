# A4 — Contributions, defects, impact, and learning

Document A. Internal. 29 December 2026.

## 1. How attribution was decided

Every commit on `main` uses the email `Ankit.Biswas@nmrk.com`.

| Display name | Commits | Treatment |
|---|---|---|
| Biswas, Ankit | 1, the full snapshot `c955b71` on 30 June 2026 | Same email, so counted as the same person. The snapshot is not split into features. |
| Ankit Biswas | 15, from 24 December 2026 through 29 December 2026 | Each diff is described below. |

No other author, no pull request, and no ticket id exists in this clone. Internship start and end dates are **not in the repository**. Do not invent them. The first and last commit dates are not an internship contract.

Lines after the snapshot, measured by `git diff --shortstat c955b71..HEAD`: **90 files changed, 3,112 insertions, 223 deletions.** That is size, not quality and not ownership.

## 2. Timeline

| Date | Commit | Type | What changed |
|---|---|---|---|
| 2026-06-30 | `c955b71` | Snapshot | Entire application as of that day |
| 2026-12-24 | `3e875c6` | Feature | Render blueprint, Docker, PostgreSQL provider, Google and Microsoft sign-in |
| 2026-12-29 | `1aa21e6` | Fix | Remove a region setting the static site did not accept |
| 2026-12-29 | `30a6e92` | Attempt | Accept a `postgresql://` URL. Deploy still crashed. Not a finished fix |
| 2026-12-29 | `8f768c9` | Fix | Store timestamps with time zone and alter existing columns |
| 2026-12-29 | `bc30ab8` | Fix | Seed role permissions so the employee menu can load |
| 2026-12-29 | `440db60` | Fix | Create the four portal accounts on PostgreSQL |
| 2026-12-29 | `e1d0642` | Fix | Seed leave balances |
| 2026-12-29 | `2398c01` | Fix | Seed shift templates and year assignments |
| 2026-12-29 | `fd7bb16` | Fix | Keep balances and shifts rolling forward |
| 2026-12-29 | `70c72b2` | Change | Login label says Username |
| 2026-12-29 | `bbbc43b` | Fix | Token carries Admin and HR, not only the long role name |
| 2026-12-29 | `505ffa8` | Fix | Clicking a notification message opens a page |
| 2026-12-29 | `00a0b47` | Fix | A new user also becomes an employee and shows on the lists |
| 2026-12-29 | `86dc331` | Fix | Directory total and manager/HR add path update immediately |
| 2026-12-29 | `03a5b3e` | Feature | Notify every active user when a person is added |

`30a6e92` is an attempted fix that did not finish the outage. The working change is `8f768c9`. Do not count both as two resolved outages.

## 3. Case studies

### 3.1 API crashed on PostgreSQL startup

- Expected: the API process stays up. Actual: it threw while inserting roles. User impact: the site had no API.
- Root cause: Npgsql 10 refuses a UTC `DateTime` written to `timestamp without time zone`. `EnsureCreated` had already built the old column type, so a mapping change alone did not alter existing columns.
- Change: `PostgresModelFixup` maps those columns to `timestamp with time zone`. `PostgresBootstrap` alters existing columns with `AT TIME ZONE 'UTC'`. Commit `8f768c9`. The URL parser in `30a6e92` was still required so Render’s connection URL could be read.
- Verification: the service reached a running state after this commit. This handbook does not re-measure that host.
- Interview (STAR): The cloud database rejected timestamps. I traced the exception to column type versus UTC values, altered existing columns, and mapped new ones as timestamptz. The process could finish seeding.

### 3.2 Employee menu was empty

- Expected: an employee sees Dashboard, Employees, Attendance, Leave, Shifts, Notifications, Settings. Actual: the sidebar had no modules.
- Root cause: `canAccessNavModule` hides a module when the `module:action` claim is missing. Admin and HR skip that check. Employees do not. The PostgreSQL role was created with zero `RolePermissions`, so the token had no permission claims.
- Change: `PostgresBootstrap.SeedAccessAsync` grants the employee set, including `dashboard:read` and `notifications:read`. A later pass also inserts grants that are missing when the role already has some rows. Commit `bc30ab8` and the grant pass in `bbbc43b` / `86dc331`.
- The user must sign in again. An old token does not grow new claims by itself.
- STAR: The menu looked like a CSS bug. It was an authorization bug. I compared the sidebar check with the token and seeded the missing grants.

### 3.3 Only one kind of account could sign in

- Expected: admin, HR, manager, and employee portal accounts. Actual: a fresh PostgreSQL database had no those rows (SQL Server seed scripts are not executed there).
- Change: `SeedPortalUsersAsync` creates the four accounts and resets the password hash when it does not match the demo password. Commit `440db60`.
- STAR: I separated “the SQL file has users” from “this database was created by EnsureCreated” and seeded the accounts on the path that actually runs.

### 3.4 Leave total stayed 0

- Expected: a total of accrued days. Actual: 0, while policy text still showed.
- Root cause: the total sums `LeaveBalances` for the year. The text is static. No balance row means zero. Accrual math in `GetAccruedEntitlement` never ran against a missing row.
- Change: seed leave types and balances (`e1d0642`), then `WorkforceContinuity` creates the current year and the next year whenever leave is read or a person is added (`fd7bb16`). Next year’s carry starts at 0 so January is not doubled.
- STAR: I traced the total to a missing table row, not to the paragraph on the form.

### 3.5 Shift calendar showed zeros

- Expected: assigned days on the month. Actual: every count was 0.
- Root cause: the calendar only paints `ShiftAssignments` that overlap the month. There were no templates and no assignments. A later bug would have returned when those assignments ended on 31 December.
- Change: seed four templates and assignments (`2398c01`). Then clear same-year 1 January–31 December end dates and create an open-ended assignment when none exists (`fd7bb16`).
- STAR: I followed the calendar query’s date overlap, then stopped the data from expiring at year end.

### 3.6 Admin and HR received 403

- Expected: settings and the permission matrix open. Actual: 403.
- Root cause: the token role was the stored display name. The attribute expects `Admin` or `HR`.
- Change: emit portal role claims from the role code, and align stored names. Commit `bbbc43b`. Users with old tokens sign in again.
- Also in that commit: location, published policy, and notification types inside continuity, so later features had rows to point at.
- STAR: I compared the claim string with the attribute string. They were different words for the same role.

### 3.7 Clicking a notification did nothing useful

- Expected: the message opens the related page for every role. Actual: only a View control navigated, and employees were bounced home by the route guard.
- Root cause: the card’s click handler was only on the compact layout. Destinations included `/reports` and `/leave/approval`, which `RoleAccessGuard` blocks for employees.
- Change: the whole card navigates; action buttons stop propagation; `destinationFor` picks a route `canAccessPath` allows. Commit `505ffa8`.
- STAR: I separated “the click handler is missing” from “the destination is forbidden,” and fixed both.

### 3.8 A newly added user did not appear

- Expected: the person shows under Users and Employees. Actual: the live list was unchanged.
- Root cause, from code and from a read of the user list at the time: create-user did not insert `Employees`, and PostgreSQL rejected inserts whose `RowVersion` was omitted. The UI also cached the old list and paged past a new last row.
- Change: create the employee row, stamp `RowVersion`, ignore stale cache writes, prepend the created user, show the form error, raise page size. Commit `00a0b47`. People who were never saved must be added again.
- STAR: I checked the database count before changing the table component. The row was not there. Then I fixed the insert and the cache.

### 3.9 The directory count did not move

- Expected: 6 people becomes 7 on the employee subtitle and on manager, HR, and admin dashboards. Actual: the total stayed on the old page length.
- Root cause: manager tokens lacked `employees:create`, `/users` was admin-only in the route list, dashboards used `items.length`, and the list subtitle used the paged array.
- Change: manager bypass and grants for those permissions, `/users` allowed for manager and HR, `totalCount` on the subtitle, dashboards reload on `wfm:employees-updated`. Commit `86dc331`. Roles and permissions stay admin-only.
- STAR: I treated “the row exists” and “the number on the page” as two bugs.

### 3.10 Nobody else was told

- Expected: every active employee, manager, HR, and admin sees a message. Actual: nothing was inserted, and the bell loaded once per session.
- Root cause: `Notifications` is per recipient. Synthetic alerts are only for manager, HR, and admin.
- Change: `WorkforceAnnouncements.NotifyUserAddedAsync` writes one unread row per active user. The UI refreshes on an interval, on focus, when the bell opens, and when the center opens. Commit `03a5b3e`. A failure to notify does not roll back the new user.
- STAR: I matched the data model (one row per person) instead of assuming one shared message.

### 3.11 Sign-in label

Commit `70c72b2` changes the login field label and placeholder to Username in the English strings and the other locale bundles, and the icon on `LoginPage.jsx`. The field still submits as the login identifier. This is a wording change, not a defect in authentication.

### 3.12 Hosting and SSO

Commit `3e875c6` adds the Docker API, `render.yaml`, PostgreSQL model fixup, and Google and Microsoft code exchange. Commit `1aa21e6` deletes a region key the static site rejected. Whether a given Google account can sign in also depends on the provider console (testing audience, redirect URI). That console is outside the repo. The code path is ready when the console allows the user.

## 4. Statistics

Scope: this clone, branch `main`, through `03a5b3e`. Formula is shown. Confidence is about Git, not about business value.

| Metric | Mine | Total | Percent | Formula | Confidence |
|---|---|---|---|---|---|
| Commits with this email | 16 | 16 | 100% | 16/16 | High for this clone only |
| Commits under “Ankit Biswas” | 15 | 16 | 93.75% | 15/16 | High |
| Commits under “Biswas, Ankit” | 1 | 16 | 6.25% | 1/16 | High |
| Finished defect groups in the December commits | 9 | 9 in that list | 100% of that list | sections 3.1–3.5 and 3.6–3.9 | High that these diffs exist. Not a team-wide bug rate |
| Feature groups in the December commits | 3 | hosting/SSO, rolling continuity, user-added notice | — | Not a percentage of all features | The June snapshot holds the original modules |
| Assigned tickets | — | — | Not measurable | No ticket list | — |
| Test coverage | — | — | Not measurable | No test project | — |
| Page load, API time, bundle size, CPU | — | — | Not measurable | No before/after measurement was stored | — |

Do not put “100% of commits” on a resume as “owned the product.” Say: “Git history in this repository records a single author email.”

### What was reduced or increased

| Area | Before | After | Percent | Class |
|---|---|---|---|---|
| API process crashing on timestamp insert | Crash on seed | Process can seed | Not calculated. Baseline is a crash, not a duration | Verified by the exception text and the later mapping. No timing benchmark |
| Employee modules visible with an empty permission set | 0 menu modules for that employee | The employee module list | Not a performance percent | Code-derived |
| Leave total when the balance row was missing | 0 days shown | Accrued total once the row exists | The screen number changes from 0 to the policy total. That is data appearing, not a speedup | Code-derived |
| Shift days painted with no assignments | 0 | Days covered by the open assignment | Same: data appearing | Code-derived |
| People returned by the API after a failed insert | Unchanged | One more user and one more employee | Example discussed in the work: 6 became 7 only after a successful add. The “6” was an observed count, not a permanent baseline | Verified observation at that time, not a lasting KPI |
| Notification recipients on add-user | 0 rows | 1 row per active user | Increase equals the active user count. Percent is undefined as a product KPI | Code-derived |
| Lines of code after the snapshot | — | +3,112 / −223 | Net increase. Not a quality reduction | Git |
| Duplicate code, complexity, manual steps, renders | — | — | Not measurable | No tool output |

There is no honest percentage for “40% faster” or “30% less duplication.” Those numbers are not in the repository.

## 5. Skills the diffs actually show

| Skill | Evidence | Do not claim |
|---|---|---|
| ASP.NET authorization | Role claims versus permission claims | That you designed RBAC from a blank page, unless you confirm the June snapshot |
| EF Core on two databases | SQL Server model running on PostgreSQL | A measured query-time improvement |
| React data loading | Cache invalidation, totals, events | A bundle-size reduction |
| OAuth PKCE | Google and Microsoft services | That every Google account can sign in without the provider console |
| Debugging with evidence | Read the live user list before changing the UI | A formal incident process |
| Git | 16 commits on `main` | Pull-request reviews. None are in this clone |

Professional skills you can describe without inventing a team: you took a broken cloud startup, compared it with the code path that really runs, and shipped small commits that each match one user-visible failure. Collaboration, stand-ups, and assigned tickets are **not in the repo**. Confirm those from memory before you say them.

## 6. Folder map

| Path | Purpose | Important contents |
|---|---|---|
| `frontend/src/pages` | Screens | One folder per module |
| `frontend/src/components` | Shared UI | Tables, cards, shell |
| `frontend/src/services` | API calls | Axios wrappers |
| `frontend/src/routes` | URL table and guard | `AppRoutes.jsx` |
| `frontend/src/config` | Who may open a URL | `roleAccess.js` |
| `frontend/src/context` | Auth, language, notifications | React context |
| `frontend/src/i18n` | Strings | English source plus four locales |
| `backend/AttendanceSystem/Controllers` | HTTP | 16 controllers |
| `backend/AttendanceSystem/Services` | Rules | One service per area |
| `backend/AttendanceSystem/Data` | EF | Context, configurations, one SQL Server migration |
| `backend/AttendanceSystem/Configuration` | Startup, Postgres seed | Bootstrap and continuity |
| `database` | SQL Server scripts | 35-table schema and patches |
| `docs` | Older notes plus this handbook | Business rules are partly stale |
| `.github/workflows` and `azure-pipelines.yml` | CI build | No deploy step |

File names for all 931 inventoried paths are in `A5-File-Inventory.md`. Deep behavior for the files that implement the journeys above is in A1 and A3. CSS files, locale maps, and DTOs are named there and are not each given a 32-field essay.

## 7. Code quality notes (no code was changed)

| Observation | Evidence | Kind |
|---|---|---|
| No automated tests | No test project | Confirmed gap |
| Two backend styles | MediatR handlers and direct service calls | Confirmed inconsistency |
| Docs drift | Table in volume 0 | Confirmed |
| Leave numbers exist in C# and in the database | `CompanyLeavePolicy` and `LeavePolicies` | Confirmed. Easy to change one and not the other |
| 401 does not refresh | `apiClient.js` | Confirmed behavior |
| Reset tokens are in memory | `AuthService` | Confirmed limit for more than one server process |
| Employee import does not call `WorkforceAnnouncements` | Only create-user and create-employee do | Confirmed gap if import should notify |

These are improvement opportunities, not work already done.
