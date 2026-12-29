# A2 — Architecture, technology, and data

Document A. Internal. 29 December 2026.

A **layer** is a group of files with one job. The **frontend** draws screens. The **backend** applies rules. The **database** stores rows. A **claim** is a fact inside the login token, such as the role.

## 1. System picture

```mermaid
flowchart TB
  browser[Browser React SPA]
  api[ASP.NET Core API]
  sql[(SQL Server local)]
  pg[(PostgreSQL on Render)]
  google[Google identity]
  ms[Microsoft identity]
  mail[SMTP email optional]
  teams[Teams webhook optional]
  browser -->|HTTPS JSON Bearer JWT| api
  api --> sql
  api --> pg
  browser --> google
  browser --> ms
  google -->|authorization code| api
  ms -->|authorization code| api
  api --> mail
  api --> teams
```

Only one database is used per running API. The choice is the connection string (`InfrastructureServiceExtensions.IsPostgres`). The local default in `appsettings.json` is SQL Server. The cloud blueprint injects a PostgreSQL URL.

Outside this repository: the host account, the Google OAuth client, the Microsoft identity app, and any mail server. The repo contains client code and `render.yaml`. It does not contain live secret values. Do not copy `appsettings.Local.json` or `.env` into notes.

## 2. Technology table

Versions come from `AttendanceSystem.csproj`, `backend/global.json`, and `frontend/package.json`. “Later commit” means a December 2026 commit after the first snapshot. “Snapshot” means the file arrived in `c955b71` and Git does not show a finer author.

| Technology | Version | Category | Purpose here | Where | Touch |
|---|---|---|---|---|---|
| C# / ASP.NET Core | SDK 10.0.300, net10.0 | Backend | HTTP API | `backend/AttendanceSystem` | Snapshot, later edits |
| Entity Framework Core | 10.0.8 | Data | Map classes to tables | `Data/` | Snapshot, Postgres fix later |
| SQL Server provider | 10.0.8 | Database | Local database | infrastructure extensions | Snapshot |
| Npgsql EF Core | 10.0.0 | Database | Cloud database | same | Later commits |
| MediatR | 12.4.1 | Pattern | Some commands and queries | `Handlers/` | Snapshot |
| FluentValidation | 11.11.0 | Validation | Request checks | `Validators/` | Snapshot |
| JWT Bearer | 10.0.8 | Auth | Access tokens | `JwtTokenService` | Snapshot, role claims later |
| BCrypt.Net-Next | 4.0.3 | Hashing | Passwords | `PasswordHasher` | Snapshot |
| Swashbuckle | 10.0.0 | Docs | Swagger in Development | `Program.cs` | Snapshot |
| React | 19.2.6 | UI | Screens | `frontend/src` | Snapshot, later UI |
| React Router | 7.16.0 | Routing | URLs | `AppRoutes.jsx` | Snapshot |
| Vite | 8 | Build | Dev and production bundle | `vite.config.js` | Snapshot |
| Axios | 1.17.0 | HTTP | Call the API | `apiClient.js` | Snapshot, SSO later |
| Recharts | 3.8.1 | Charts | Dashboards and reports | report and dashboard pages | Snapshot |
| ESLint | 10 | Quality | Frontend CI | `eslint.config.js` | Snapshot |
| GitHub Actions | workflow | CI | Build both apps | `.github/workflows/ci.yml` | Snapshot |
| Azure Pipelines | yaml | CI | Build both apps | `azure-pipelines.yml` | Snapshot |
| Docker | Dockerfile | Deploy | API image on `$PORT` | `backend/Dockerfile` | Later commit |
| Render blueprint | yaml | Deploy | API, static site, database | `render.yaml` | Later commits |
| Automated test framework | none found | Tests | — | — | Not used |

There is no Redux. State is React context plus `localStorage`. CSS is per component. Logging is ASP.NET’s logger. No performance-monitoring product is wired in.

Inferred, because no architecture decision record exists: JWT avoids server sessions; BCrypt avoids clear-text passwords; PostgreSQL was added so the cloud blueprint’s database could run the same model.

## 3. Backend layers

| Layer | Job | Folder |
|---|---|---|
| Host | Port, CORS, auth, errors, Postgres seed | `Program.cs` |
| Controllers | HTTP and attributes | `Controllers/` |
| Handlers | MediatR for some features | `Handlers/` |
| Services | Rules | `Services/Implementations` |
| Repositories | Queries | `Repositories/` |
| EF configuration | Columns and keys | `Data/Configurations` |
| Entities | Row shape | `Models/Entities` |
| DTOs | JSON shape | `DTOs/` |
| Permission filter | `module:action` checks | `Authorization/RequirePermissionAttribute.cs` |

`Result<T>` is success or a message inside a service. Controllers wrap that in `ApiResponse<T>` (`success`, `data`, `message`, `errors`). `ExceptionMiddleware` hides raw exceptions from clients.

`LoggingBehavior`, `ValidationBehavior`, and `TransactionBehavior` run for MediatR requests. A controller that calls a service directly skips them. Both styles are in the code.

## 4. How a call moves

```mermaid
sequenceDiagram
  participant Page
  participant Axios as apiClient
  participant Ctrl as Controller
  participant Svc as Service
  participant Db as Database
  Page->>Axios: function call
  Axios->>Ctrl: Authorization Bearer
  Ctrl->>Svc: DTO
  Svc->>Db: repository or DbContext
  Db-->>Svc: rows
  Svc-->>Ctrl: Result
  Ctrl-->>Axios: ApiResponse
  Axios-->>Page: JSON
  Page->>Page: setState and render
```

CORS policy name: `Frontend`. On the cloud host, `RENDER=true` skips HTTPS redirect because the platform already terminates TLS. The process listens on `0.0.0.0` and `PORT`. Health is `GET /health`.

## 5. Sign-in picture

```mermaid
flowchart TD
  login[Password or SSO] --> user[Load user roles and permissions]
  user --> jwt[Issue access and refresh JWT]
  jwt --> store[localStorage key wfm_auth_session]
  store --> call[Later calls send the access token]
  call --> role{Role attribute}
  role --> perm{Permission attribute}
  perm --> action[Service runs]
```

The access token carries user id, employee code, name, email, roles, and permission claims. `JwtTokenService` adds Admin, HR, Manager, or Employee from the role code. `[Authorize(Roles = "Admin,HR")]` does not match a long display name such as Human Resources.

Password reset keeps a token in `IMemoryCache` for 30 minutes. A restart drops it. `POST /api/auth/refresh` exists. The Axios 401 handler does not call it; it clears the session.

Google and Microsoft use PKCE: the browser creates a verifier, the provider returns a code, the API exchanges the code. `LoginWithExternalEmailAsync` finds the user by email. If none exists, it creates an employee user. The stored password is not checked.

## 6. Frontend picture

`main.jsx` starts `App.jsx` (language and auth providers), then `AppRoutes.jsx`. Signed-in pages use `RoleAccessGuard` and `MainLayout`. Notifications poll only after login, because `NotificationProvider` is inside the layout.

Routes live in `routeConfig.js`. Who may open them lives in `roleAccess.js`. Pages load through `lazyPages.js`.

Caches are small and local: `requestCache.js` and the employee list cache. The list cache stores a request id so an old response cannot replace the list after a person is added.

## 7. Database

| Place | Engine | How tables appear |
|---|---|---|
| Developer machine | SQL Server, script name WFIMS | `database/*.sql` or EF migration `20260629101407_InitialCreate` |
| Cloud blueprint | PostgreSQL | `EnsureCreated`, `PostgresModelFixup`, `PostgresBootstrap` |

`PostgresModelFixup` maps SQL Server types onto PostgreSQL. `datetime2` becomes `timestamp with time zone`. Existing columns are altered on boot because `EnsureCreated` does not rebuild a table that is already there. Npgsql refused UTC values in `timestamp without time zone`, which crashed startup. `RowVersion` is stored as a byte array. On PostgreSQL the app writes a one-byte value when the array is empty, because the database was rejecting the insert. SQL Server still generates its own row version.

### Tables in `02_Schema_Tables.sql`

The script creates 35 tables.

- Organization: Departments, Locations, Teams, Employees, EmployeeTeams
- Access: Users, Roles, Modules, PermissionActions, Permissions, RolePermissions, UserRoles, UserLoginActivities
- Shifts: ShiftTemplates, ShiftHolidays, ShiftAssignments
- Attendance: AttendanceRecords, AttendanceEvents, AttendanceCorrections
- Leave: LeaveTypes, LeaveBalances, LeaveRequests, LeaveApprovalSteps, LeavePolicies, LeavePolicyRules
- Notifications: NotificationTypes, Notifications, UserNotificationPreferences
- Reports: ReportDefinitions, ReportExecutions
- Configuration: SystemSettings, AttendancePolicies, SecurityPolicies, IntegrationConfigurations
- Audit: AuditLogs

Employees reference department, location, manager, user, and a working shift. Attendance is one row per employee per date. Leave requests reference employee and leave type.

The C# context maps the operational sets the API uses. Some script tables (teams, holidays, report executions, integration rows) are SQL-side. Check `ApplicationDbContext` before assuming a `DbSet` exists.

PostgreSQL startup does not run `04_SeedData.sql`. A new cloud database gets four portal users, department GEN, a Bengaluru location if none exists, a published leave policy, leave types, balances, four shift templates, and open assignments. The large named demo set exists only after the SQL Server seed.

Reads hide soft-deleted rows. People are not hard-deleted by a public delete API; user status can change. Leave and attendance rows stay so history remains. MediatR requests marked transactional use `TransactionBehavior`. Announcements save the notification type first, then the notification rows.

## 8. Deployment and CI

`render.yaml` names three resources: Docker web service `wfims-api` with health `/health`, static site `wfims-web`, and database `wfims-db`. The site build bakes the API base URL into the JavaScript. A new API URL needs a new frontend build. CI on GitHub and Azure DevOps builds the API and lints and builds the frontend. CI does not deploy and does not run a test suite. Branch `DEV-TEST` is listed only on the Azure pipeline.

## 9. Security shape you can defend

Passwords are BCrypt hashes. Sensitive routes have server attributes, not only hidden buttons. SSO redirect URIs are allow-listed. Public GUIDs are what the client sends, not raw numeric keys. Reset tokens are memory-only. A 401 does not silently refresh. `TestAuthController` is a token smoke check, not a product screen.

## 10. Patterns worth naming

| Pattern | Where | Limit |
|---|---|---|
| Layered API | controllers, services, repositories | Some controllers use MediatR instead |
| Repository | `IUserRepository` and peers | Some services also use `DbContext` |
| DTO | `DtoMappers` | Entities are not the JSON contract |
| RBAC | roles and `module:action` | Two checks, and they can disagree if the token is old |
| Soft delete | `IsDeleted` | Not every table |
| Concurrency token | `RowVersion` | PostgreSQL value is written by the app |
| PKCE | Google and Microsoft services | Lets the browser finish OAuth without putting the client secret in JavaScript |
