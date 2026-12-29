# A1 — Project, business domain, and functions

Document A. Internal. 29 December 2026.

A **module** is a group of screens that do one business job, such as Leave. An **API** is a URL the browser calls so the server can read or write the database. A **role** is the job type stored on the user: employee, manager, HR, or admin.

## 1. Three ways to explain the project

### 30 seconds

WFIMS is a workforce web app. Employees check in, apply for leave, and see their shift. Managers and HR approve leave and attendance corrections. Admins manage users, roles, and settings. Everyone signs in with a username or email and a password. If their saved email is a Google or Microsoft account, they can also use those buttons.

### 2 minutes

Companies lose time when attendance, leave, and shift plans live in spreadsheets. WFIMS puts them in one system with four roles. An employee records the workday and asks for leave. A manager approves the team’s requests and can add a user. HR and admin look across the organization, maintain people, and change policy settings. The browser is a React application. The server is an ASP.NET Core API. Local development uses SQL Server. The cloud deployment uses PostgreSQL. Sign-in returns a JWT, which is a signed token the browser sends on later requests so the server knows who is calling.

### 5–10 minutes

The repository has three main parts. `frontend/` is a React 19 single-page app built with Vite. `backend/AttendanceSystem/` is one .NET 10 Web API. `database/` is a set of SQL Server scripts. On Render, the API container talks to PostgreSQL. Startup for PostgreSQL creates the schema with Entity Framework `EnsureCreated` and then seeds roles, permissions, four portal users, leave types, balances, and shift templates in `PostgresBootstrap` and `WorkforceContinuity`. SQL Server is not seeded by that class. Local SQL Server is expected to be built from the scripts or the EF migration `20260629101407_InitialCreate`.

A request starts in a page, goes through `apiClient.js` with a Bearer token, hits a controller, and usually a service. Some older paths also use MediatR commands and queries. Services use repositories and `ApplicationDbContext`. Responses use `ApiResponse<T>`: `success`, `data`, `message`, `errors`.

Authorization has two layers. ASP.NET role checks look for the role names Admin, HR, Manager, and Employee. Permission checks look for claims such as `employees:read`. Admin and HR skip permission checks. Managers skip a short list of employee and user permissions so they can add people without a new token. The sidebar uses both the role’s module list and those permission claims. If the permission claim is missing, the menu item stays hidden even when the role would otherwise allow it. That is why an employee with no permission rows once saw an empty menu.

The product name in code and in `PROJECT_KNOWLEDGE_BASE.md` is Workforce Intelligence Attendance Management System, associated with Newmark in that knowledge base. The knowledge base is a June 2026 snapshot. Prefer this handbook when they conflict.

## 2. Why it exists

| Real-world problem | What the application does | Evidence |
|---|---|---|
| Attendance written in sheets | Check-in, check-out, breaks, history, correction approval | `AttendanceController`, `AttendanceService` |
| Leave agreed over email | Apply, balance, approve or reject, published policy | `LeaveController`, `LeaveService`, `CompanyLeavePolicy` |
| Nobody knows who works which hours | Shift templates, assignments, calendar | `ShiftController`, `ShiftService` |
| New joiners are invisible to the team | Add user creates a user and an employee, then notifies every active user | `UserService`, `WorkforceAnnouncements` |
| People should only see their job’s screens | Role plus permission claims, route guard | `roleAccess.js`, `RequirePermissionAttribute`, `JwtTokenService` |

Who uses it: employees, their managers, HR, and administrators of one organization. Industry: workforce operations / HR operations. The repository does not contain a signed business case or a customer list. Calling it “for Newmark” comes from `PROJECT_KNOWLEDGE_BASE.md` and from `@nmrk.com` addresses in seed data. That is repository evidence, not a contract.

## 3. Business glossary

| Term | Meaning | In this app | Where |
|---|---|---|---|
| Employee | A person who works for the organization | Row in `Employees`, usually linked to a `Users` row | `Employee` entity |
| User | A login account | Username, email, password hash, status | `User` entity |
| Role | What job the account has | Codes `employee`, `hr`, `manager`, `admin`. Tokens also carry Admin, HR, Manager, Employee | `Roles`, `JwtTokenService` |
| Permission | A fine-grained allow, `module:action` | Example `leave:approve` | `Permissions`, `RolePermissions` |
| Department | Organizational group | Code and name, for example GEN / General on a fresh PostgreSQL seed | `Departments` |
| Location | Office | Includes a time zone. PostgreSQL seed creates BLR Bengaluru, Asia/Kolkata, if none exists | `WorkforceContinuity` |
| Shift template | A named work pattern with start and end | Morning, Evening, Night, General on PostgreSQL | `ShiftTemplates` |
| Shift assignment | Which template applies to which employee over a date range | Open-ended when `EffectiveTo` is null, so it continues past year end | `ShiftAssignments` |
| Attendance record | One employee, one date | Status such as Present or Late | `AttendanceRecords` |
| Attendance event | A punch | Check-in, check-out, break start, break end | `AttendanceEvents` |
| Attendance correction | A request to fix a punch | Pending until someone with `attendance:approve` accepts or rejects it | `AttendanceCorrections` |
| Leave type | A category of absence | Casual, Earned, Sick, Floater, Bereavement, Paternity, Maternity | `LeaveTypes`, `CompanyLeavePolicy` |
| Leave balance | Days available for one employee, one type, one year | Must exist or the screen total is 0 | `LeaveBalances` |
| Accrual | Days earned as the year progresses | Casual and earned and sick: monthly rate × month number, capped | `GetAccruedEntitlement` |
| Leave request | A dated ask for time off | Pending, then approved or rejected | `LeaveRequests` |
| Published leave policy | The company rule set marked published | Version row plus rules | `LeavePolicies`, `LeavePolicyRules` |
| Notification | A message for one recipient | Stored per `RecipientUserId`. It is not one shared row | `Notifications` |
| Public id | A GUID the API shows instead of the numeric key | Safer than exposing `bigint` ids | `PublicId` columns |
| Soft delete | Row kept but marked deleted | Queries filter `IsDeleted` | `ISoftDeletable` |
| Portal account | A built-in login for each role | Created by PostgreSQL bootstrap and by SQL seed, with different demo people in the SQL seed | `PostgresBootstrap`, `04_SeedData.sql` |
| JWT | Signed token proving who called the API | Access token plus refresh token | `JwtTokenService` |
| SSO | Sign in with Google or Microsoft | Matched by email. The app password is not checked | `LoginWithExternalEmailAsync` |

### How the business cycle connects

```mermaid
flowchart LR
  hire[Person is added] --> account[User plus employee row]
  account --> notice[Notification to every active user]
  account --> shift[Open shift assignment]
  account --> balance[Leave balance for this year and next]
  account --> work[Daily check-in and check-out]
  work --> correct[Optional correction]
  correct --> manager[Approver decision]
  account --> leave[Leave request]
  leave --> approver[Approver decision]
  approver --> block[Approved leave blocks punches]
  work --> reports[Reports for manager HR admin]
```

Hiring is “add user” or “add employee”. From that day the person can sign in, appears in the directory, has leave numbers, and has a shift. Each workday they punch. If a punch is wrong, they use the correction flow. If they need time off, they apply. An approver accepts or rejects. Approved leave blocks check-in for those dates (`AttendanceService`). Managers, HR, and admin read reports. Employees are blocked from report routes by `RoleAccessGuard`.

### Leave numbers in code

From `CompanyLeavePolicy.Rules` (these are in C#, not only in the database):

| Type | How days are calculated | Cap |
|---|---|---|
| Casual | 0.75 × calendar month | 9 |
| Earned | 1.25 × calendar month | 15 |
| Sick | 0.75 × calendar month | 9 |
| Floater | full cap, max 1 day per six months | 2 |
| Bereavement | full cap | 5 |
| Paternity | full cap; hidden for female employees in the gender filter | 5 |
| Maternity | full cap; hidden for everyone who is not female | 5 |

December example for a non-female employee, once a balance row exists: 9 + 15 + 9 + 2 + 5 + 5 = 45. The screen shows 0 when the balance row for that year is missing, even if the policy text is visible. `WorkforceContinuity` creates missing balance rows for the current year and the next year when leave or shifts are opened, and when a person is added.

## 4. Functional modules

Shared UI shell: `MainLayout` with `Sidebar`, `TopNav`, notification bell, and profile. Language comes from `LanguageContext` (`en-IN` plus Bengali, Hindi, Tamil, Telugu bundles). Theme is stored locally.

Permissions below are the route rules in `roleAccess.js` plus controller attributes. Admin and HR pass permission attributes. A manager passes `employees:create/read/update` and `users:read/create/update` inside `RequirePermissionAttribute`.

### 4.1 Authentication

Purpose: prove who is calling. Users: everyone. Screens: `/login`, `/forgot-password`, `/reset-password`, `/auth/google/callback`, `/auth/microsoft/callback`. The four role URLs redirect to `/login`.

Login fields: one box labeled Username, one password box. The username box accepts the account username or the email. Password must be the password stored for that account (BCrypt). Google or Microsoft buttons do not use that password. They require the email on the account to equal the email Google or Microsoft returns.

Validation: empty identifier fails; wrong password increments failed attempts and can lock the account (`AuthService`). SSO fails closed if the provider is not configured.

APIs: `POST /api/auth/login`, `refresh`, `forgot-password`, `reset-password`, `change-password`, `GET /api/auth/me`, `GET /api/auth/sso-config`, `POST /api/auth/google`, `POST /api/auth/microsoft`.

Edge case: a 401 on a normal API clears the session and sends the browser to `/login`. The 401 handler does not call refresh.

### 4.2 Dashboards

Purpose: a home page per role. Routes: `/dashboard/employee`, `/dashboard/manager`, `/dashboard/hr`, `/dashboard/admin`. `/dashboard` redirects to the signed-in role’s home.

Employee: own attendance and leave shortcuts. Manager: team size from `employees.totalCount`. HR and admin: organization counts. Opening the page loads several APIs through `dashboardService.js`. After a person is added, the page listens for `wfm:employees-updated` and reloads the count.

### 4.3 Employees

Purpose: the staff directory. Route `/employees`. Add and edit (`/employees/add`, `/employees/edit/:id`) are blocked for the employee role. Detail `/employees/:id` is allowed.

List: search, department filter taken from the people actually returned, page size requested at 200, subtitle `{count} employees` from `totalCount`. Table page size is 8, so the subtitle is the directory total and the table footer is the visible filter count.

Create fields used by the UI include name, email, department, joining date, employment type, optional shift. The API requires code, names, email, department public id, joining date, and employment type.

Add user is a different screen (Users). It also creates an employee row if one does not already exist for that user id or email, then runs continuity (balance and shift) and announces the new person.

### 4.4 Users, roles, permissions

Purpose: accounts and access. Routes: `/users` for manager, HR, and admin; `/roles` and `/permissions` for admin only.

Add-user fields: username, email, password (minimum 8), role, and the other fields on `UserFormModal`. Password is required on create. The same password is what the form login checks. The email is what Google matches.

`POST /api/users` allows roles Admin, HR, and Manager. Status change and full update stay Admin and HR.

Roles screen lists roles and can create or edit them (admin). Permissions screen edits the matrix (`GET/PUT /api/permissions/matrix`).

### 4.5 Attendance

Purpose: the workday record. Routes: `/attendance` (today’s punches and breaks), `/attendance/history`, `/attendance/approval` (not for employees).

Actions: check-in, check-out, break start, break end. History filters by date. Approval lists pending corrections for `attendance:approve`.

Business rule: approved leave covering the date rejects punches. A missing “today” record returns HTTP 404; the frontend treats that as “not checked in yet”, not as a crash.

### 4.6 Leave

Purpose: time off. Routes: `/leave/apply`, `/leave/history`, `/leave/approval` (not for employees).

Apply: leave type, dates, reason. The server checks entitlement in `LeaveEntitlementService`. History lists requests. Approval is `leave:approve`.

Policy text on the apply screen is not the same thing as the numeric balance. The number comes from balance rows plus `GetAccruedEntitlement`. HR and admin can update the published policy (`PUT /api/leave-policies/published`).

### 4.7 Shifts

Purpose: who works which hours. Routes: `/shift/calendar` for all roles that can open the app; `/shift/assignment` blocked for employees.

The calendar expands assignments that overlap the month. An assignment that runs 1 January through 31 December of the same year is opened (end date cleared) by `WorkforceContinuity`, and employees with no open assignment receive one. That is why a new year does not require a manual reload of the calendar, once this code is running.

### 4.8 Notifications

Purpose: tell people what happened. Routes: `/notifications`, preferences under notifications and under settings.

Each row has one recipient. The bell loads `/api/notifications/me`. The list refreshes about every 30 seconds while the tab is visible, on focus, when the bell opens, and when the center opens. The whole card is clickable. Mark read and Archive do not navigate. If the stored route is forbidden for that role, the card opens a page that role may open: leave history, attendance history, shift calendar, profile, or the notification center. Manager, HR, and admin can still open approval and report routes.

“New user added” is inserted for every active user, including the new person. The message names the actor, the new person’s name and username, and the role. The route is `/employees`.

Synthetic team alerts (pending leave, fixed insight ids) are appended for manager, HR, and admin only. They are not database rows. Mark-read on those ids does not update a row.

### 4.9 Reports

Purpose: summaries for people who manage others. Routes under `/reports` are blocked for employees. Pages: attendance, leave, workforce analytics. `GET /api/reports` returns report definitions. Charts on the pages use Recharts. There is no separate analytics warehouse in this repository.

### 4.10 Settings

`/settings/profile` for every role: profile, password change, picture, language, theme. `/settings/notifications` and `/settings/system` are blocked for employees. System settings are Admin and HR on the API. If no `SystemSettings` rows exist, GET still returns success with an empty list. The page can show SSO fields; secrets must stay in environment or setting storage, not in the handbook.

### 4.11 Audit and lookups

`GET /api/audit/recent` feeds recent activity where the UI asks for it. `GET /api/lookup/departments`, `locations`, and `leave-types` fill dropdowns. The path is `/api/lookup`, not `/api/lookups`.

## 5. One complete journey: add a person

1. Admin, HR, or manager opens `/users` and submits the form.
2. `userService.createUser` sends `POST /api/users` with the Bearer token.
3. `UserController` checks role Admin, HR, or Manager, then `UserService.CreateUserAsync`.
4. The service writes `Users` and a role link, then ensures an `Employees` row (code like `E` plus hex, department, joining date, job title, row version).
5. `WorkforceContinuity.EnsureAsync` fills leave balances and an open shift if missing.
6. `WorkforceAnnouncements.NotifyUserAddedAsync` writes one unread in-app notification per active user.
7. The browser invalidates the employee cache, dispatches `wfm:employees-updated`, clears filters, and prepends the new user.
8. Directory subtitle and dashboard totals reload from `totalCount`.
9. Other signed-in people see the bell update on refresh.

If the announcement fails, the user create still succeeds. The error is logged. If the employee link fails, the user create still succeeds and is logged. A person added before this code was deployed was not repaired automatically; they have to be added again.

## 6. One complete journey: sign in

Form path: `LoginPage` → `POST /api/auth/login` → `GetForLoginAsync` (username, or email if the text contains `@`) → BCrypt verify → status and lock checks → JWT with portal role claims → `localStorage` key `wfm_auth_session` → role dashboard.

Google path: PKCE in `sessionStorage` → Google → `/auth/google/callback` → `POST /api/auth/google` → identity email → existing user or a new employee provisioned with a `G` code → JWT. No password check. The Google account must be allowed by that Google app’s audience settings. That setting lives in Google’s console, not in this repository.

## 7. Failure examples

| What the user sees | Cause in code |
|---|---|
| Empty sidebar | Role has no permission rows, and the user is not admin/HR, so `hasPermission` hides every item |
| Leave total 0 | No `LeaveBalances` row for that year |
| Calendar all zeros | No overlapping `ShiftAssignments` |
| Add user seems to do nothing | Insert failed, or the list was cached, or the new row was on a later table page. Current code prepends, raises the API page size, and stores `totalCount` |
| Clicking a notification returns to the dashboard | The route was blocked for that role. Current code picks an allowed route |
| Admin settings returns 403 | Token role was the long role name, while `[Authorize(Roles = "Admin,HR")]` expects `Admin` and `HR`. Current tokens add the short names. Old tokens need a new sign-in |
| Google button fails | Provider not configured, redirect URI not allowed, or the Google app is still in testing and the account is not a test user |
