# WFIMS — Project Knowledge Base

> **Document purpose:** Complete technical knowledge source for generating a production Software Design Document (SDD).  
> **System name:** WFIMS — Workforce Intelligence & Management System (Attendance System)  
> **Repository layout:** `backend/` (ASP.NET Core API), `frontend/` (React SPA), `database/` (SQL Server scripts)  
> **Schema:** `dbo` (migrated from legacy `wf`)  
> **Generated from:** Actual codebase analysis — classes, routes, tables, and files referenced below exist in the repository.

---

## 1. Executive Summary

### 1.1 Project Purpose

WFIMS is an enterprise **Workforce Intelligence & Attendance Management System** for Newmark. It unifies employee lifecycle management, daily attendance tracking, leave workflows, shift scheduling, notifications, reporting, and administrative configuration in a single web application backed by SQL Server.

### 1.2 Business Problem Solved

| Problem | WFIMS Solution |
|---------|----------------|
| Manual / fragmented attendance tracking | Real-time check-in/out, break tracking, correction approval workflow |
| Inconsistent leave policies | Configurable `LeavePolicies` + `LeavePolicyRules` in database; gender-aware maternity/paternity |
| Poor visibility into workforce schedules | Shift calendar, assignments, department/team filters, KPI dashboards |
| Role sprawl and access control gaps | JWT + RBAC with `Roles`, `Permissions`, `RolePermissions`, claim-based `RequirePermission` |
| Siloed HR/admin tools | Single portal with role-specific dashboards and navigation |

### 1.3 Target Users

| Role | Code | Primary responsibilities |
|------|------|------------------------|
| **Employee** | `employee` | Check-in/out, apply leave, view directory, shift calendar (read-only) |
| **Manager** | `manager` | Team leave/attendance approval, shift assignment, reports |
| **HR** | `hr` | Employee CRUD, leave policy, org-wide reports, settings (with Admin) |
| **Admin** | `admin` | User/role/permission management, system settings, full access |

**Demo credentials (seed):** See `database/04_SeedData.sql` and `docs/BUSINESS_RULES.md`.

### 1.4 Key Modules

```mermaid
mindmap
  root((WFIMS))
    Authentication
      Login JWT Refresh
      Password Reset
      Profile Picture
    Employees
      Directory CRUD Import
      Org Hierarchy
    Attendance
      Check-in Out Breaks
      History Corrections
    Leave
      Apply Balance Policy
      Approval Workflow
    Shifts
      Calendar Assignment
      Templates
    Notifications
      In-app Email Teams
      Preferences
    Reports
      Attendance Leave Analytics
    Administration
      Users Roles Permissions
    Settings
      Profile System Policies
      SSO Teams Integration
```

### 1.5 Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 8, React Router 7, Axios, Recharts, CSS modules/shared CSS |
| **Backend** | C# / .NET 10, ASP.NET Core Web API, EF Core 10, MediatR, FluentValidation |
| **Database** | Microsoft SQL Server 2022, database `WFIMS`, schema `dbo` |
| **Auth** | JWT Bearer (HMAC-SHA256), BCrypt password hashing |
| **API docs** | Swagger / OpenAPI (Development) |
| **CI/CD** | Azure DevOps (`azure-pipelines.yml`), GitHub Actions (`.github/workflows/ci.yml`) |
| **DevOps target** | Azure App Service (planned), Azure DevOps Git repo `WFI` |
| **Integrations** | Microsoft Entra ID (SSO config), Microsoft Teams webhooks (notifications) |

---

## 2. System Architecture

### 2.1 Overall Architecture

Three-tier architecture: **React SPA** → **ASP.NET Core REST API** → **SQL Server**.

```mermaid
flowchart TB
    subgraph Client["Browser (React SPA)"]
        Pages[Pages / Components]
        Services[API Services / Axios]
        Session[localStorage wfm_auth_session]
    end

    subgraph API["ASP.NET Core API :5000"]
        Controllers[15 Controllers]
        MediatR[MediatR Handlers]
        Svc[16 Domain Services]
        Repo[Repositories + UnitOfWork]
        EF[ApplicationDbContext EF Core]
    end

    subgraph Data["SQL Server WFIMS"]
        Tables[35+ dbo tables]
        EFHist[dbo.__EFMigrationsHistory]
    end

    Pages --> Services
    Services -->|HTTPS JSON Bearer JWT| Controllers
    Controllers --> MediatR
    Controllers --> Svc
    MediatR --> Svc
    Svc --> Repo
    Repo --> EF
    EF --> Tables
```

### 2.2 Frontend Architecture

- **Entry:** `frontend/src/main.jsx` → `App.jsx`
- **Routing:** `frontend/src/routes/AppRoutes.jsx` + `routeConfig.js` (lazy-loaded pages)
- **Layout:** `AuthLayout` (public auth pages) | `MainLayout` → `AppShell` (Sidebar + TopNav + outlet)
- **Guards:** `RoleAccessGuard.jsx` — JWT session + `canAccessPath()` from `config/roleAccess.js`
- **State:** React Context (`AuthContext`, `LanguageContext`, `NotificationContext`) + localStorage stores — **no Redux**
- **API layer:** `services/apiClient.js` (Axios interceptors, 401 → logout), feature services (`employeeService.js`, etc.)
- **i18n:** `context/LanguageContext.jsx` + `i18n/strings/*.en.js` + regional locales (`bn-IN`, `hi-IN`, `ta-IN`, `te-IN`)

### 2.3 Backend Architecture

Single unified project: `backend/AttendanceSystem/`

| Layer | Location | Responsibility |
|-------|----------|----------------|
| **Controllers** | `Controllers/*.cs` | HTTP endpoints, auth attributes, `ApiResponse<T>` envelope |
| **Handlers** | `Handlers/Commands/`, `Handlers/Queries/` | MediatR CQRS (partial — hybrid with direct service calls) |
| **Services** | `Services/Implementations/` | Business logic |
| **Repositories** | `Repositories/Implementations/` | EF Core data access |
| **Entities** | `Models/Entities/` | Domain model (26 mapped entities) |
| **DTOs** | `DTOs/` | API contracts |
| **Data** | `Data/ApplicationDbContext.cs`, `Data/Configurations/` | EF mappings, schema `dbo` |
| **Validators** | `Validators/` | FluentValidation rules |
| **Middleware** | `Middleware/` | Exception handling, JWT setup, MediatR behaviors |

### 2.4 Database Architecture

- **Database:** `WFIMS` on SQL Server / LocalDB `(localdb)\MSSQLLocalDB`
- **Schema:** `dbo` (default SQL Server schema)
- **Tables:** 35 application tables + `dbo.__EFMigrationsHistory`
- **PK pattern:** `BIGINT IDENTITY` internal PK + `UNIQUEIDENTIFIER PublicId` for external API references
- **Soft delete:** `IsDeleted` on many entities; global query filters in EF configurations
- **Concurrency:** `RowVersion` on auditable entities
- **Provisioning:** SQL scripts `database/01–12` + EF Core migration `20260629101407_InitialCreate` (baseline)

### 2.5 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User Browser
    participant LP as LoginPage
    participant AC as AuthContext
    participant AS as authService.js
    participant API as AuthController
    participant Auth as AuthService
    participant JWT as JwtTokenService

    U->>LP: username + password
    LP->>AC: login(credentials)
    AC->>AS: POST /api/auth/login
    AS->>API: LoginRequestDto
    API->>Auth: LoginAsync (via MediatR LoginCommand)
    Auth->>Auth: BCrypt verify password
    Auth->>JWT: Generate access + refresh tokens
    JWT-->>Auth: JWT with user_id, roles, permissions claims
    Auth-->>API: LoginResponseDto
    API-->>AS: ApiResponse envelope
    AS->>AS: saveAuthSession → localStorage wfm_auth_session
    AS-->>AC: session + user
    AC->>U: navigate to role dashboard
```

**JWT claims (`JwtTokenService`):** `user_id`, `employee_code`, email, `full_name`, role claims, `permission` claims, `token_type=access|refresh`.

**Token config (`appsettings.json` → `JwtSettings`):** Issuer `Newmark`, Audience `NewmarkEmployees`, 60 min access, 7 day refresh.

### 2.6 Authorization (RBAC)

Three mechanisms used together:

1. **`[Authorize]`** — valid JWT required
2. **`[Authorize(Roles = "Admin,HR")]`** — role name match
3. **`[RequirePermission("module:action")]`** — checks `permission` claims via `ICurrentUserService`; **Admin** and **HR** bypass permission checks

**Permission format:** `{module}:{action}` e.g. `employees:create`, `leave:approve`, `attendance:approve`.

**Frontend mirror:** `usePermissions.js` — `can(module, action)`; Admin/HR bypass. Sidebar filtered by `config/roleAccess.js` → `ROLE_NAV_MODULES`, `EMPLOYEE_BLOCKED_PATTERNS`, admin-only paths.

### 2.7 Request Lifecycle (Backend)

```mermaid
flowchart LR
    A[HTTP Request] --> B[ExceptionMiddleware]
    B --> C[HTTPS Redirect]
    C --> D[CORS Frontend policy]
    D --> E[UseAuthentication JWT]
    E --> F[UseAuthorization]
    F --> G[Controller Action]
    G --> H{MediatR or Service?}
    H -->|MediatR| I[LoggingBehavior]
    I --> J[ValidationBehavior FluentValidation]
    J --> K[TransactionBehavior UnitOfWork]
    K --> L[Handler → Service]
    H -->|Direct| L
    L --> M[Repository → DbContext]
    M --> N[ApiResponse JSON]
```

### 2.8 Response Lifecycle

All API responses use `Models/Common/ApiResponse.cs`:

```csharp
{ "success": true|false, "message": "...", "data": { ... }, "errors": [...] }
```

Frontend unwraps via `services/apiUtils.js` → `unwrapResponse()`.

### 2.9 Dependency Injection

Registered in `Program.cs`:

| Extension | File | Registers |
|-----------|------|-----------|
| `AddApplicationServices()` | `Configuration/ApplicationServiceExtensions.cs` | MediatR, FluentValidation, domain services |
| `AddInfrastructureServices()` | `Configuration/InfrastructureServiceExtensions.cs` | DbContext, repositories, JWT options, notification senders |
| `AddJwtAuthentication()` | `Middleware/AuthenticationExtensions.cs` | JWT Bearer handler |

**Scoped:** All services, repositories, `IUnitOfWork`, `ICurrentUserService`.

### 2.10 Middleware

| Order | Component | File |
|-------|-----------|------|
| 1 | `ExceptionMiddleware` | `Middleware/ExceptionMiddleware.cs` — catches unhandled exceptions → 500 JSON |
| 2 | Swagger (Dev only) | `Middleware/AuthenticationExtensions.cs` |
| 3 | HTTPS redirection | — |
| 4 | CORS `"Frontend"` | Origins from `Cors:AllowedOrigins` |
| 5 | Authentication | JWT Bearer |
| 6 | Authorization | ASP.NET Core |

**MediatR pipeline behaviors:** `LoggingBehavior`, `ValidationBehavior`, `TransactionBehavior`.

### 2.11 Error Handling

- **Global:** `ExceptionMiddleware` → `ApiResponse.Fail(message)` HTTP 500
- **Business failures:** `Result<T>` / `Result` pattern — services return failure without throwing; controllers map to appropriate HTTP status
- **Validation:** FluentValidation via `ValidationBehavior` → `ValidationResultFactory`
- **Frontend:** `getErrorMessage()` in `apiUtils.js`; 401 interceptor clears session and redirects to `/login`

---

## 3. Frontend Analysis

### 3.1 Folder Structure

```
frontend/src/
├── App.jsx, main.jsx
├── components/     # ~50 reusable UI folders (AppShell, Sidebar, TopNav, ShiftCalendar, etc.)
├── config/           # roleAccess.js
├── context/          # AuthContext, LanguageContext, NotificationContext
├── hooks/            # usePermissions, useRoleAccess, useCurrentEmployee, etc.
├── i18n/             # translations, strings/*.en.js, locales/
├── layouts/          # MainLayout, AuthLayout
├── mappers/          # apiMappers.js (API DTO → UI model)
├── pages/            # Feature pages by domain
├── routes/           # AppRoutes, RoleAccessGuard, routeConfig, lazyPages
├── services/         # API clients + mock data
├── styles/           # globals.css, dark-theme.css, responsive.css
└── utils/            # validation, shift calendar, export helpers
```

### 3.2 Routing Summary

Defined in `frontend/src/routes/routeConfig.js` (`ROUTES` constant) and wired in `AppRoutes.jsx`.

**Public routes:** `/login`, `/forgot-password`, `/reset-password`  
**Protected routes:** All others wrapped in `RoleAccessGuard` + `MainLayout`

**Legacy login redirects:** `/employee/login`, `/hr/login`, `/manager/login`, `/admin/login` → `/login`

### 3.3 Page Inventory

| Route | Page Component | Purpose |
|-------|----------------|---------|
| `/login` | `LoginPage` | Unified login, language picker, SSO placeholder |
| `/forgot-password` | `ForgotPasswordPage` | Password reset request |
| `/reset-password` | `ResetPasswordPage` | Set new password with token |
| `/dashboard` | `DashboardRedirect` | Routes to role-specific dashboard |
| `/dashboard/employee` | `EmployeeDashboardPage` | Personal KPIs, quick actions |
| `/dashboard/manager` | `ManagerDashboardPage` | Team metrics, pending approvals |
| `/dashboard/hr` | `HRDashboardPage` | Org-wide HR KPIs |
| `/dashboard/admin` | `AdminDashboardPage` | System health, audit alerts |
| `/employees` | `EmployeeListPage` | Directory, search, CSV import |
| `/employees/add` | `EmployeeFormPage` | Create employee |
| `/employees/edit/:id` | `EmployeeFormPage` | Edit employee |
| `/employees/:id` | `EmployeeDetailsPage` | Profile + reporting hierarchy |
| `/attendance` | `AttendanceDashboardPage` | Check-in/out, breaks |
| `/attendance/history` | `AttendanceHistoryPage` | Historical records |
| `/attendance/approval` | `AttendanceApprovalPage` | Correction approvals |
| `/leave/apply` | `ApplyLeavePage` | Submit leave request |
| `/leave/history` | `LeaveHistoryPage` | Leave history |
| `/leave/approval` | `LeaveApprovalPage` | Approve/reject leave |
| `/shift/calendar` | `ShiftCalendarPage` | Enterprise shift calendar |
| `/shift/assignment` | `ShiftAssignmentPage` | Bulk template assignment |
| `/notifications` | `NotificationCenterPage` | In-app inbox |
| `/notifications/preferences` | `NotificationPreferencesPage` | Channel preferences |
| `/reports/attendance` | `AttendanceReportPage` | Attendance analytics |
| `/reports/leave` | `LeaveReportPage` | Leave analytics |
| `/reports/analytics` | `WorkforceAnalyticsPage` | Workforce KPIs |
| `/users` | `UsersPage` | User CRUD (Admin) |
| `/roles` | `RolesPage` | Role management (Admin) |
| `/permissions` | `PermissionsPage` | Permission matrix (Admin) |
| `/settings/profile` | `ProfileSettingsPage` | Personal settings |
| `/settings/notifications` | `SettingsNotificationPreferencesPage` | Notification prefs |
| `/settings/system` | `SystemSettingsPage` | Org policies, SSO, Teams |
| `/success` | `SuccessPage` | Post-action confirmation |

### 3.4 Shift Calendar Page (Detailed)

**File:** `frontend/src/pages/Shift/ShiftCalendarPage.jsx`

| Aspect | Implementation |
|--------|----------------|
| **Purpose** | Visual workforce schedule with role-gated assign/copy/auto/publish/export |
| **Components** | `ShiftCalendar`, `ShiftLegend`, `AssignShiftModal`, `DayDetailPanel`, `ShiftBadgeDetailModal`, `ShiftExportMenu`, `ConfirmModal` |
| **Data utils** | `shiftCalendarData.js`, `shiftCalendarStore.js` (session draft layer), `shiftCalendarPermissions.js` |
| **API** | `fetchShiftCalendar`, `fetchShifts`, `fetchEmployees`, `fetchDepartments`, `createShiftAssignment` |
| **Actions** | Assign Shift, Copy Previous Week, Auto Schedule, Publish, Export (CSV/Excel/PDF), Print |
| **Assign modal** | Employee dropdown (searchable), department filter, start/end date range, shift type, times, notes |
| **Permissions** | Admin/HR/Manager assign; Employee read-only calendar access |

### 3.5 State Management

| Mechanism | Storage | Used for |
|-----------|---------|----------|
| `AuthContext` | React state + `localStorage` | Session, login/logout |
| `LanguageContext` | React state + profile store | i18n `t()` |
| `NotificationContext` | React state + API | Unread count, notification list |
| `authSession.js` | `localStorage` key `wfm_auth_session` | JWT token, user object |
| `userProfileStore.js` | `localStorage` | Profile picture, language pref |
| `shiftCalendarStore.js` | `sessionStorage` | Draft shift assignments (copy/auto/publish) |

### 3.6 API Communication

- **Base URL:** `import.meta.env.VITE_API_BASE_URL` (default `http://localhost:5000`)
- **Client:** `services/apiClient.js` — Axios instance with request interceptor (Bearer token) and response interceptor (401 handling)
- **Mapping:** `mappers/apiMappers.js` — `mapEmployeeFromApi`, `mapLeaveRequestFromApi`, etc.

### 3.7 Role-Based Navigation

**Config:** `frontend/src/config/roleAccess.js`

- `ROLE_NAV_MODULES` — which sidebar modules each role sees
- `EMPLOYEE_BLOCKED_PATTERNS` — URL patterns employees cannot access
- Admin-only: `/users`, `/roles`, `/permissions`
- `canAccessPath(pathname, roleCode)` used by `RoleAccessGuard`

### 3.8 Forms & Validation

| Validator file | Used by |
|----------------|---------|
| `utils/validation.js` | Shared email, password, required |
| `utils/employeeValidation.js` | `EmployeeFormPage` |
| `utils/leaveValidation.js` | `ApplyLeavePage` |
| `utils/settingsValidation.js` | `ProfileSettingsPage` |
| `utils/shiftCalendarData.js` | `validateAssignment()` in shift calendar |

---

## 4. Backend Analysis

### 4.1 Solution Structure

```
backend/
├── AttendanceSystem.slnx
├── global.json                    # .NET SDK 10.0.300
├── Directory.Build.props
├── AttendanceSystem/              # Single Web API project
│   ├── Program.cs
│   ├── Controllers/               # 15 controllers
│   ├── Services/                  # Interfaces + Implementations
│   ├── Repositories/
│   ├── Handlers/                  # MediatR
│   ├── DTOs/
│   ├── Models/Entities/
│   ├── Data/                      # DbContext, Configurations, Migrations
│   ├── Validators/
│   ├── Middleware/
│   ├── Configuration/
│   ├── Authorization/
│   └── Helpers/
└── tools/HashGenerator/           # BCrypt utility for seeds
```

### 4.2 Controllers (15)

| Controller | Route prefix | Auth |
|------------|--------------|------|
| `HealthController` | `/health` | Anonymous |
| `AuthController` | `/api/auth` | Mixed |
| `TestAuthController` | `/api/test` | Authorize |
| `EmployeeController` | `/api/employees` | Authorize + permissions |
| `AttendanceController` | `/api/attendance` | Authorize + permissions |
| `LeaveController` | `/api/leave`, `/api/leave-policies` | Authorize + roles |
| `ShiftController` | `/api/shifts` | Authorize + roles |
| `UserController` | `/api/users` | Authorize + permissions/roles |
| `RoleController` | `/api/roles` | Authorize + Admin for writes |
| `PermissionController` | `/api/permissions` | Authorize Admin/HR |
| `NotificationController` | `/api/notifications` | Authorize |
| `SettingsController` | `/api/settings` | Admin, HR |
| `ReportController` | `/api/reports` | Authorize |
| `AuditController` | `/api/audit` | Authorize |
| `LookupController` | `/api/lookup` | Authorize |

### 4.3 Services (16 implementations)

| Service | Key responsibilities |
|---------|---------------------|
| `AuthService` | Login, refresh, password flows, profile picture |
| `EmployeeService` | CRUD, pagination, import, department filter |
| `AttendanceService` | Check-in/out, breaks, history, leave-block validation |
| `AttendanceCorrectionService` | Pending corrections, approve/reject |
| `LeaveService` | Requests, balances, approve/reject, gender-aware types |
| `LeaveEntitlementService` | Available days calculation |
| `LeavePolicyService` | Published policy CRUD |
| `LeaveNotificationService` | Manager notifications on pending leave |
| `ShiftService` | Templates, assignments, calendar |
| `NotificationService` | In-app notifications, preferences |
| `UserService` | User CRUD, status |
| `RoleService` | Role CRUD, permissions |
| `PermissionService` | Permission matrix |
| `SettingsService` | System settings, Teams webhook test |
| `ReportService` | Report catalog (Newmark constants) |
| `AuditService` | Recent audit logs |

### 4.4 Repositories

- **Generic:** `IRepository<T>`, `Repository<T>`
- **Unit of Work:** `IUnitOfWork` / `UnitOfWork` — `SaveChangesAsync()`
- **Specialized:** `UserRepository`, `EmployeeRepository`, `AttendanceRepository`, `LeaveRequestRepository`, `LeaveBalanceRepository`, `ShiftRepository`, `DepartmentRepository`, `RoleRepository`, `PermissionRepository`, `NotificationRepository`, `AuditLogRepository`, `SystemSettingRepository`

### 4.5 Entities (26 in DbContext)

`User`, `Role`, `Module`, `PermissionAction`, `Permission`, `UserRole`, `RolePermission`, `Department`, `Location`, `Employee`, `Shift`, `ShiftAssignment`, `Attendance`, `AttendanceEvent`, `AttendanceCorrection`, `LeaveType`, `LeaveRequest`, `LeaveApprovalStep`, `LeaveBalance`, `LeavePolicy`, `LeavePolicyRule`, `NotificationType`, `Notification`, `UserNotificationPreference`, `AuditLog`, `SystemSetting`

**Note:** SQL scripts also define `Teams`, `EmployeeTeams`, `ShiftHolidays`, `ReportDefinitions`, `ReportExecutions`, `AttendancePolicies`, `SecurityPolicies`, `IntegrationConfigurations`, `UserLoginActivities` — some are seeded but not all mapped in EF `ApplicationDbContext`.

### 4.6 Program.cs Bootstrap

```csharp
// Services
builder.Services.AddControllers();
builder.Services.AddSwaggerWithJwtBearer();
builder.Services.AddMemoryCache();
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(configuration);
builder.Services.AddJwtAuthentication(configuration);
builder.Services.AddCors(...);

// Startup hooks (before middleware)
await WarmUpDatabaseAsync();
await DemoAccountPasswordSync.SyncIfLocalDatabaseAsync();

// Pipeline
app.UseMiddleware<ExceptionMiddleware>();
app.UseSwagger(); // Development
app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

### 4.7 MediatR (Partial CQRS)

**Commands:** `LoginCommand`, `RefreshTokenCommand`, `CheckInCommand`, `CheckOutCommand`, `CreateEmployeeCommand`, `UpdateEmployeeCommand`, `ImportEmployeesCommand`, `CreateLeaveRequestCommand`

**Queries:** `GetCurrentUserQuery`, `GetEmployeesQuery`, `GetEmployeeByIdQuery`, `GetLeaveRequestsQuery`, `GetShiftsQuery`, `GetAvailableReportsQuery`, etc.

**Not all controllers use MediatR** — many call services directly (hybrid architecture).

---

## 5. Database Analysis

### 5.1 ER Diagram (Core Entities)

```mermaid
erDiagram
    Users ||--o| Employees : UserId
    Users ||--o{ UserRoles : UserId
    Roles ||--o{ UserRoles : RoleId
    Roles ||--o{ RolePermissions : RoleId
    Permissions ||--o{ RolePermissions : PermissionId
    Modules ||--o{ Permissions : ModuleId

    Departments ||--o{ Employees : DepartmentId
    Locations ||--o{ Employees : LocationId
    Employees ||--o{ Employees : ManagerId
    ShiftTemplates ||--o{ Employees : WorkingShiftTemplateId

    Employees ||--o{ AttendanceRecords : EmployeeId
    Employees ||--o{ LeaveRequests : EmployeeId
    Employees ||--o{ LeaveBalances : EmployeeId
    Employees ||--o{ ShiftAssignments : EmployeeId

    LeaveTypes ||--o{ LeaveRequests : LeaveTypeId
    LeaveTypes ||--o{ LeaveBalances : LeaveTypeId
    LeavePolicies ||--o{ LeavePolicyRules : LeavePolicyId

    AttendanceRecords ||--o{ AttendanceEvents : AttendanceRecordId
    AttendanceRecords ||--o{ AttendanceCorrections : AttendanceRecordId

    Users ||--o{ Notifications : RecipientUserId
    NotificationTypes ||--o{ Notifications : NotificationTypeId
```

### 5.2 Table Catalog (35 application tables)

| Table | Purpose |
|-------|---------|
| `Departments` | Org units (TECH, HR, FIN, etc.) |
| `Locations` | Office locations + timezone |
| `Teams` | Sub-groups within departments |
| `Users` | Portal login accounts |
| `Roles` | employee, manager, hr, admin |
| `Modules` | RBAC module definitions |
| `PermissionActions` | create, read, update, delete, approve, export |
| `Permissions` | Module × Action matrix entries |
| `RolePermissions` | Granted permissions per role |
| `UserRoles` | User-to-role assignments |
| `UserLoginActivities` | Login audit trail |
| `Employees` | Workforce records linked to Users |
| `EmployeeTeams` | Employee team membership |
| `ShiftTemplates` | Morning, Evening, Night, General shifts |
| `ShiftHolidays` | Public holidays |
| `ShiftAssignments` | Employee shift effective dates |
| `AttendanceRecords` | Daily attendance per employee |
| `AttendanceEvents` | Check-in/out/break events |
| `AttendanceCorrections` | Correction requests + approval |
| `LeaveTypes` | CASUAL, EARNED, SICK, MATERNITY, etc. |
| `LeaveBalances` | Entitled/used/pending days per year |
| `LeaveRequests` | Leave applications |
| `LeaveApprovalSteps` | Multi-level approval tracking |
| `NotificationTypes` | Notification categories |
| `Notifications` | In-app/email/Teams messages |
| `UserNotificationPreferences` | Per-user channel prefs |
| `ReportDefinitions` | Report catalog metadata |
| `ReportExecutions` | Report run history |
| `SystemSettings` | Key-value org settings |
| `AttendancePolicies` | Versioned attendance rules |
| `LeavePolicies` | Versioned leave entitlements |
| `LeavePolicyRules` | Per leave-type max days |
| `SecurityPolicies` | Password/MFA/session rules |
| `IntegrationConfigurations` | SSO, Teams webhook JSON |
| `AuditLogs` | Entity change audit trail |
| `__EFMigrationsHistory` | EF Core migration tracking |

### 5.3 Key Entity: Employees

| Column | Type | Notes |
|--------|------|-------|
| `EmployeeId` | BIGINT PK | Internal |
| `PublicId` | UNIQUEIDENTIFIER | API external ID |
| `UserId` | FK → Users | Portal link |
| `EmployeeCode` | NVARCHAR | e.g. EMP-1001 |
| `FirstName`, `LastName` | NVARCHAR | |
| `Gender` | NVARCHAR(20) | Added script 10 — maternity/paternity logic |
| `DepartmentId` | FK → Departments | |
| `ManagerId` | FK → Employees | Self-reference |
| `WorkingShiftTemplateId` | FK → ShiftTemplates | Default shift |
| `EmploymentStatus`, `EmploymentType` | NVARCHAR | Active/Intern/Full-Time/etc. |

### 5.4 Indexes

30+ non-clustered indexes in `database/03_Indexes.sql` — optimized for:
- User login / status queries
- Employee department/manager lookups
- Attendance by employee + date
- Leave requests by status and date range
- Shift assignments by employee + date range
- Notifications by recipient + status
- Audit logs by time, user, entity

### 5.5 Migration Strategy

| Approach | Scripts / Tools |
|----------|-----------------|
| **Greenfield** | `00_RunAll.sql` → scripts 01–04 |
| **Incremental patches** | Scripts 05–10 (employment types, gender, leave consolidation, org shifts) |
| **Schema rename** | `11_MigrateWfSchemaToDbo.sql` — wf → dbo |
| **EF baseline** | `12_EFMigrationsHistory_Baseline.sql` + `20260629101407_InitialCreate` |
| **Future changes** | `dotnet ef migrations add` + `dotnet ef database update` |
| **Backup/restore** | `.bacpac` export (local, not in Git) |

### 5.6 Seed Data

`database/04_SeedData.sql` seeds:
- 7 departments, 5 locations, 3 teams
- 4 roles, 48 permissions, 16 users
- 16 employees with manager hierarchy
- 6 shift templates, leave types/balances
- Sample attendance, leave, notifications, policies, audit logs

---

## 6. API Inventory

### 6.1 Authentication APIs

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| POST | `/api/auth/login` | Anonymous | Login → JWT |
| POST | `/api/auth/refresh` | Anonymous | Refresh access token |
| GET | `/api/auth/me` | JWT | Current user profile |
| POST | `/api/auth/forgot-password` | Anonymous | Reset email |
| POST | `/api/auth/reset-password` | Anonymous | Set new password |
| POST | `/api/auth/change-password` | JWT | Change password |
| PUT | `/api/auth/profile-picture` | JWT | Upload profile photo |
| GET | `/api/auth/sso-config` | Anonymous | SSO public config |

### 6.2 Employee APIs

| Method | Route | Auth | Permission |
|--------|-------|------|------------|
| GET | `/api/employees` | JWT | — |
| GET | `/api/employees/{publicId}` | JWT | — |
| POST | `/api/employees` | JWT | `employees:create` |
| PUT | `/api/employees/{publicId}` | JWT | `employees:update` |
| POST | `/api/employees/import` | JWT | `employees:create` |

### 6.3 Attendance APIs

| Method | Route | Auth | Permission |
|--------|-------|------|------------|
| POST | `/api/attendance/check-in` | JWT | — |
| POST | `/api/attendance/check-out` | JWT | — |
| POST | `/api/attendance/break-start` | JWT | — |
| POST | `/api/attendance/break-end` | JWT | — |
| GET | `/api/attendance/today/{employeePublicId}` | JWT | — |
| GET | `/api/attendance/history` | JWT | — |
| GET | `/api/attendance/history/{employeePublicId}` | JWT | — |
| GET | `/api/attendance/corrections/pending` | JWT | `attendance:approve` |
| POST | `/api/attendance/corrections/{id}/approve` | JWT | `attendance:approve` |
| POST | `/api/attendance/corrections/{id}/reject` | JWT | `attendance:approve` |

**Business rule:** Check-in/out blocked if employee has approved leave on that date (`AttendanceService`).

### 6.4 Leave APIs

| Method | Route | Auth | Permission/Role |
|--------|-------|------|-----------------|
| POST | `/api/leave/requests` | JWT | — |
| GET | `/api/leave/requests/all` | JWT | — |
| GET | `/api/leave/requests/{employeePublicId}` | JWT | — |
| GET | `/api/leave/requests/pending` | JWT | `leave:approve` |
| GET | `/api/leave/balance/{employeePublicId}` | JWT | — |
| POST | `/api/leave/requests/{id}/approve` | JWT | `leave:approve` |
| POST | `/api/leave/requests/{id}/reject` | JWT | `leave:approve` |
| GET | `/api/leave-policies/published` | JWT | — |
| PUT | `/api/leave-policies/published` | JWT | Admin, HR |
| PUT | `/api/leave-policies/published/rules` | JWT | Admin, HR |

### 6.5 Shift APIs

| Method | Route | Auth | Role |
|--------|-------|------|------|
| GET | `/api/shifts` | JWT | — |
| GET | `/api/shifts/{publicId}` | JWT | — |
| GET | `/api/shifts/assignments` | JWT | — |
| POST | `/api/shifts/assignments` | JWT | Admin, HR, Manager |
| GET | `/api/shifts/calendar` | JWT | — |

### 6.6 Other APIs

| Group | Routes | Notes |
|-------|--------|-------|
| **Users** | `/api/users` CRUD + status | Admin/HR |
| **Roles** | `/api/roles` CRUD + permissions | Admin writes |
| **Permissions** | `/api/permissions/matrix` | Admin/HR read, Admin write |
| **Notifications** | `/api/notifications/me`, preferences | Per-user |
| **Settings** | `/api/settings` | Admin, HR |
| **Reports** | `/api/reports` | Catalog |
| **Audit** | `/api/audit/recent` | Recent logs |
| **Lookup** | `/api/lookup/departments`, `locations`, `leave-types` | Dropdowns |
| **Health** | `/health` | Anonymous |

---

## 7. Business Workflows

### 7.1 Login Workflow

```mermaid
flowchart TD
    A[User opens /login] --> B[Enter username + password]
    B --> C[POST /api/auth/login]
    C --> D{Valid credentials?}
    D -->|No| E[Show error]
    D -->|Yes| F[Generate JWT + refresh token]
    F --> G[Save wfm_auth_session]
    G --> H{roleCode}
    H -->|employee| I[/dashboard/employee]
    H -->|manager| J[/dashboard/manager]
    H -->|hr| K[/dashboard/hr]
    H -->|admin| L[/dashboard/admin]
```

### 7.2 Attendance Check-In Workflow

```mermaid
sequenceDiagram
    participant E as Employee
    participant UI as AttendanceDashboardPage
    participant API as AttendanceController
    participant Svc as AttendanceService
    participant DB as AttendanceRecords

    E->>UI: Click Check In
    UI->>API: POST /api/attendance/check-in
    API->>Svc: CheckInAsync
    Svc->>Svc: Validate approved leave not on date
    Svc->>DB: Create AttendanceRecord + Event
    Svc-->>UI: Success
    UI->>E: Update timeline + status
```

**Validation:** Approved leave blocks check-in (`LeaveService.HasApprovedLeaveOnDate`).

### 7.3 Leave Application Workflow

```mermaid
flowchart TD
    A[Employee opens /leave/apply] --> B[Load balances GET /api/leave/balance]
    B --> C[Select leave type dates reason]
    C --> D[Frontend leaveValidation + policy rules]
    D --> E[POST /api/leave/requests]
    E --> F[Create LeaveRequest Pending]
    F --> G[Notify manager LeaveNotificationService]
    G --> H[Manager opens /leave/approval]
    H --> I{Approve or Reject}
    I -->|Approve| J[POST approve → Update balance]
    I -->|Reject| K[POST reject → Release pending days]
```

**Gender rule:** Female employees see Maternity Leave; male employees see Paternity Leave (`leaveGenderUtils.js`, `LeaveService`).

### 7.4 Shift Assignment Workflow

```mermaid
flowchart TD
    A[Manager opens Shift Calendar] --> B[Click Assign Shift]
    B --> C[AssignShiftModal: select employee dept dates]
    C --> D[validateAssignment shiftCalendarData.js]
    D --> E[POST /api/shifts/assignments per date]
    E --> F[addDraftAssignments session store]
    F --> G[Refresh calendar GET /api/shifts/calendar]
```

**Draft operations (session only):** Copy week, auto schedule, publish — stored in `shiftCalendarStore.js` until backend endpoints exist.

### 7.5 Employee Management Workflow

1. HR/Admin navigates to `/employees`
2. `GET /api/employees` — paginated list
3. Add: `/employees/add` → `POST /api/employees` (requires `employees:create`)
4. Edit: `/employees/edit/:id` → `PUT /api/employees/{publicId}`
5. Import: CSV → `POST /api/employees/import`
6. Lookup data: `GET /api/lookup/departments`, shifts from `GET /api/shifts`

### 7.6 User / Role / Permission Management

1. Admin → `/users` → `UserController` CRUD
2. Admin → `/roles` → `RoleController` + role permissions
3. Admin → `/permissions` → `PermissionController` matrix batch update
4. Changes persist to `RolePermissions` table

---

## 8. Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-001 | System shall authenticate users via username/email and password and issue JWT access + refresh tokens |
| FR-002 | System shall enforce role-based navigation restricting Employee access to approved modules only |
| FR-003 | System shall allow Admin and HR to create, update, and import employee records |
| FR-004 | System shall display employee directory with search, sort, and department filters |
| FR-005 | System shall support employee gender field for gender-specific leave type display |
| FR-006 | System shall allow employees to check in, check out, and record break start/end |
| FR-007 | System shall block attendance actions when employee has approved leave on the date |
| FR-008 | System shall maintain attendance history viewable by employee or org-wide for managers+ |
| FR-009 | System shall support attendance correction requests with manager approval workflow |
| FR-010 | System shall allow employees to apply for leave with balance and policy validation |
| FR-011 | System shall calculate leave balances from `LeaveBalances` consolidated by canonical leave type |
| FR-012 | System shall route leave requests to managers/HR for approval or rejection |
| FR-013 | System shall display maternity leave for female employees and paternity leave for male employees |
| FR-014 | System shall provide shift calendar with month/week views and role-based actions |
| FR-015 | System shall allow Admin/HR/Manager to assign shifts via API with date range support |
| FR-016 | System shall provide shift assignment page for bulk template-based assignment |
| FR-017 | System shall deliver in-app notifications with read/archive and preference management |
| FR-018 | System shall support email and Teams notification channels (configurable) |
| FR-019 | System shall provide attendance, leave, and workforce analytics reports with export |
| FR-020 | System shall allow Admin to manage users, roles, and permission matrix |
| FR-021 | System shall allow Admin/HR to configure system settings, leave policies, and integrations |
| FR-022 | System shall support profile settings including password change and profile picture |
| FR-023 | System shall provide multi-language UI (en-IN, bn-IN, hi-IN, ta-IN, te-IN) |
| FR-024 | System shall expose lookup APIs for departments, locations, and leave types |
| FR-025 | System shall maintain audit logs for administrative actions |
| FR-026 | System shall store all application tables in `dbo` schema per team standard |
| FR-027 | System shall track EF Core migrations in `dbo.__EFMigrationsHistory` |

---

## 9. Non-Functional Requirements

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-001 | Performance | API responses for list endpoints use pagination (`PaginatedResult<T>`) |
| NFR-002 | Performance | Database indexes on high-query columns (employee+date, leave status, notifications) |
| NFR-003 | Scalability | Stateless API — JWT enables horizontal scaling of API instances |
| NFR-004 | Availability | SQL Server with `READ_COMMITTED_SNAPSHOT` enabled |
| NFR-005 | Security | Passwords hashed with BCrypt; JWT signed HMAC-SHA256 |
| NFR-006 | Security | HTTPS required in production (`RequireHttpsMetadata = true`) |
| NFR-007 | Maintainability | Layered architecture: Controllers → Services → Repositories |
| NFR-008 | Maintainability | EF Fluent API configurations per entity in `Data/Configurations/` |
| NFR-009 | Reliability | EF Core retry on failure (`EnableRetryOnFailure(maxRetryCount: 3)`) |
| NFR-010 | Usability | Role-specific dashboards and sidebar navigation |
| NFR-011 | Usability | Responsive CSS (`styles/responsive.css`) |
| NFR-012 | Accessibility | Semantic HTML in components; i18n for regional languages |
| NFR-013 | Audit | `AuditLogs` table + `AuditController` |
| NFR-014 | Logging | ASP.NET Core logging + MediatR `LoggingBehavior` |
| NFR-015 | Backup | SQL `.bacpac` export supported; scripts for full rebuild |
| NFR-016 | Recovery | Idempotent migration scripts 05–12 |
| NFR-017 | Deployment | Azure Pipelines build backend + frontend artifacts |
| NFR-018 | Deployment | Environment-specific config via `appsettings.json` + gitignored `.env` |

---

## 10. Security Analysis

### 10.1 JWT Authentication

- **Implementation:** `JwtTokenService`, `AuthenticationExtensions.AddJwtAuthentication()`
- **Storage (frontend):** `localStorage` key `wfm_auth_session`
- **Expiry:** 60 min access, 7 day refresh
- **Validation:** Issuer, audience, lifetime, signing key

### 10.2 RBAC

- **Database:** `Roles`, `Permissions`, `RolePermissions`, `UserRoles`
- **Runtime:** JWT role + permission claims
- **Custom filter:** `RequirePermissionAttribute` in `Authorization/`
- **Frontend:** `roleAccess.js` + `usePermissions.js`

### 10.3 Password Security

- **Hashing:** BCrypt via `PasswordHasher` / `BCrypt.Net-Next`
- **Policy:** Configurable via `SecurityPolicies` (min length, expiry, MFA flag)
- **Frontend validation:** `validatePasswordComplexity()` in `utils/validation.js`

### 10.4 CORS

- **Policy name:** `"Frontend"`
- **Allowed origins:** `http://localhost:5173`, `http://localhost:3000` (configurable)

### 10.5 SQL Injection Protection

- EF Core parameterized queries throughout repositories
- No raw SQL in services (except SQL migration scripts)

### 10.6 XSS Protection

- React JSX auto-escaping
- No `dangerouslySetInnerHTML` in core flows

### 10.7 Secrets Management

- **Gitignored:** `.env`, `appsettings.Local.json`, `secrets.json`
- **Production requirement:** Move JWT `SecretKey`, connection strings, SMTP credentials to Azure Key Vault / App Service settings
- **Current dev risk:** JWT secret in `appsettings.json` — must rotate for production

---

## 11. Deployment Analysis

### 11.1 Environments

| Environment | Frontend | Backend | Database |
|-------------|----------|---------|----------|
| **Development** | `localhost:5173` (Vite) | `localhost:5000` | LocalDB `WFIMS` |
| **CI** | `npm ci` + build | `dotnet build` Release | Not deployed in pipeline |
| **Production (planned)** | Azure Static Web Apps / App Service | Azure App Service | Azure SQL |

### 11.2 Build Process

**Backend:**
```bash
cd backend/AttendanceSystem
dotnet restore
dotnet build -c Release
dotnet publish -c Release -o ./publish
```

**Frontend:**
```bash
cd frontend
npm ci
npm run lint
npm run build   # VITE_API_BASE_URL set at build time
```

### 11.3 Azure Pipeline (`azure-pipelines.yml`)

- **Triggers:** `main`, `master`, `develop`, `DEV-TEST`
- **Pool:** `ubuntu-latest`
- **Jobs:** Backend (restore, build, publish → artifact) | Frontend (npm ci, lint, build → artifact)
- **Branches synced:** `main` and `DEV-TEST` at commit `b0678c4` (as of last push)

### 11.4 Database Migration (Deploy Checklist)

1. Run `11_MigrateWfSchemaToDbo.sql` if legacy `wf` schema exists
2. Run incremental scripts 05–10 as needed
3. Run `12_EFMigrationsHistory_Baseline.sql` once before first EF update
4. Future: `dotnet ef database update`

### 11.5 Environment Variables

| Variable | Location | Purpose |
|----------|----------|---------|
| `ConnectionStrings:DefaultConnection` | appsettings | SQL Server |
| `Jwt:*` | appsettings | Token signing |
| `Cors:AllowedOrigins` | appsettings | CORS |
| `Notifications:*` | appsettings | Email/Teams |
| `VITE_API_BASE_URL` | frontend .env | API base URL (build-time) |

---

## 12. Project Structure

### 12.1 Repository Tree (Key Paths)

```
Attendance-System/
├── PROJECT_KNOWLEDGE_BASE.md      # This document
├── azure-pipelines.yml
├── .github/workflows/ci.yml
├── backend/
│   ├── AttendanceSystem.slnx
│   ├── global.json
│   ├── STRUCTURE.md
│   └── AttendanceSystem/
│       ├── Program.cs
│       ├── Controllers/           # 15 API controllers
│       ├── Services/              # Business logic
│       ├── Repositories/          # Data access
│       ├── Handlers/              # MediatR
│       ├── DTOs/                  # API contracts
│       ├── Models/Entities/       # Domain entities
│       ├── Data/
│       │   ├── ApplicationDbContext.cs
│       │   ├── Configurations/    # 26 EF configs
│       │   ├── Migrations/        # EF migrations
│       │   └── DesignTimeDbContextFactory.cs
│       ├── Validators/
│       ├── Middleware/
│       ├── Configuration/
│       ├── Authorization/
│       └── Helpers/
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── components/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── config/roleAccess.js
│       └── context/
├── database/
│   ├── 01_CreateDatabase.sql
│   ├── 02_Schema_Tables.sql
│   ├── 03_Indexes.sql
│   ├── 04_SeedData.sql
│   ├── 05–10_*.sql               # Incremental patches
│   ├── 11_MigrateWfSchemaToDbo.sql
│   ├── 12_EFMigrationsHistory_Baseline.sql
│   └── README.md
└── docs/
    └── BUSINESS_RULES.md
```

### 12.2 Folder Responsibilities

| Folder | Responsibility |
|--------|----------------|
| `backend/AttendanceSystem/Controllers` | HTTP API surface |
| `backend/AttendanceSystem/Services` | Business rules and orchestration |
| `backend/AttendanceSystem/Repositories` | EF Core queries and persistence |
| `backend/AttendanceSystem/Data` | DbContext, mappings, migrations |
| `frontend/src/pages` | Route-level page components |
| `frontend/src/components` | Reusable UI building blocks |
| `frontend/src/services` | Axios API clients |
| `frontend/src/config` | Role access rules |
| `database/` | Authoritative SQL schema and seed scripts |

---

## 13. Design Patterns

| Pattern | Where Used | Why |
|---------|------------|-----|
| **Layered Architecture** | Controllers → Services → Repositories | Separation of concerns |
| **Repository Pattern** | `IRepository<T>`, specialized repos | Abstract EF Core access |
| **Unit of Work** | `IUnitOfWork`, `TransactionBehavior` | Transaction boundary |
| **Service Layer** | 16 domain services | Encapsulate business logic |
| **DTO Pattern** | `DTOs/` folder | Decouple API from entities |
| **Result Pattern** | `Result<T>`, `IResult` | Explicit success/failure without exceptions |
| **Dependency Injection** | `Program.cs`, extension methods | Testability, loose coupling |
| **Options Pattern** | `JwtSettings`, `NotificationSettings` | Typed configuration |
| **Mediator (partial CQRS)** | MediatR commands/queries | Login, check-in, employee CRUD |
| **Pipeline Behavior** | Logging, Validation, Transaction | Cross-cutting MediatR concerns |
| **Factory** | `ValidationResultFactory` | Validation failure mapping |
| **Strategy** | `IEmailNotificationSender`, `ITeamsNotificationSender` | Pluggable notification channels |
| **Public ID Pattern** | `PublicId` GUID on entities | External API stability |
| **Soft Delete** | `IsDeleted` + query filters | Logical deletion |
| **ApiResponse Envelope** | All controller responses | Consistent JSON contract |

**Not used:** Full CQRS (many controllers bypass MediatR), Event Sourcing, Microservices.

---

## 14. Code Quality Assessment

### 14.1 Strengths

- Clear folder separation in both frontend and backend
- Consistent `ApiResponse<T>` envelope
- RBAC implemented at API and UI levels
- SQL scripts + EF migrations dual path documented
- i18n infrastructure for 5 locales
- CI pipeline validates lint + build on both stacks

### 14.2 Technical Debt

| Area | Issue | Recommendation |
|------|-------|----------------|
| **Hybrid MediatR** | Some controllers call services directly; unused query handlers exist | Standardize on MediatR or remove unused handlers |
| **Shift draft layer** | Copy/auto/publish use `sessionStorage` only | Add backend endpoints for persistence |
| **Report service** | Returns static catalog, not live DB queries | Wire to `ReportDefinitions` / analytics queries |
| **SSO** | UI placeholder, config endpoint exists | Complete Entra ID OAuth flow |
| **Secrets in appsettings** | JWT key in plain text | Azure Key Vault for production |
| **bin/ artifacts** | Some debug DLLs tracked on DEV-TEST branch history | Enforce `.gitignore`, remove from Git history |
| **EF coverage gap** | Not all SQL tables mapped in DbContext | Map remaining entities or document intentional omission |
| **Index script** | `03_Indexes.sql` existence checks reference legacy `wf` schema name | Update IF NOT EXISTS checks to `dbo` |

### 14.3 SOLID Assessment

| Principle | Assessment |
|-----------|------------|
| **S** Single Responsibility | Services are reasonably focused per domain |
| **O** Open/Closed | Permission matrix extensible via DB seed |
| **L** Liskov Substitution | Repository interfaces consistently implemented |
| **I** Interface Segregation | Specialized repository interfaces where needed |
| **D** Dependency Inversion | Constructor injection throughout |

### 14.4 Security Concerns

- JWT secret in source-controlled `appsettings.json`
- Profile picture upload — verify file type/size validation
- Rate limiting not implemented on login endpoint
- MFA flag in policy but not fully enforced in login flow

---

## 15. Future Enhancements

| Priority | Enhancement | Rationale |
|----------|-------------|-----------|
| High | Persist shift copy/auto/publish to backend | Currently session-only drafts |
| High | Azure SQL + App Service deployment | Production hosting |
| High | Azure Key Vault for secrets | Security hardening |
| Medium | Complete Microsoft Entra ID SSO | Enterprise auth requirement |
| Medium | Live report generation from DB | Replace static report catalog |
| Medium | Rate limiting + account lockout polish | Brute-force protection |
| Medium | Unit + integration test suite | CI quality gate |
| Medium | Real-time notifications (SignalR) | Live bell updates |
| Low | Mobile-responsive PWA | Field employee check-in |
| Low | Geolocation on check-in | Attendance verification |
| Low | Biometric integration | Enterprise WFM standard |
| Low | Multi-tenant org support | SaaS expansion |

---

## Appendix A — Configuration File Reference

| File | Purpose |
|------|---------|
| `backend/AttendanceSystem/appsettings.json` | Connection string, JWT, CORS, notifications |
| `backend/AttendanceSystem/appsettings.Development.json` | Debug logging |
| `backend/global.json` | .NET SDK version |
| `backend/AttendanceSystem/Data/Migrations/` | EF Core migration files |
| `frontend/.env.example` | `VITE_API_BASE_URL` template |
| `frontend/vite.config.js` | Vite build config |
| `azure-pipelines.yml` | Azure DevOps CI |
| `.github/workflows/ci.yml` | GitHub Actions CI |
| `frontend/src/config/roleAccess.js` | Frontend RBAC rules |
| `backend/AttendanceSystem/Helpers/Constants/DatabaseSchema.cs` | Schema name `dbo` |

## Appendix B — Key Class Index

| Class | File |
|-------|------|
| `ApplicationDbContext` | `Data/ApplicationDbContext.cs` |
| `AuthService` | `Services/Implementations/AuthService.cs` |
| `LeaveService` | `Services/Implementations/LeaveService.cs` |
| `ShiftService` | `Services/Implementations/ShiftService.cs` |
| `RequirePermissionAttribute` | `Authorization/RequirePermissionAttribute.cs` |
| `ExceptionMiddleware` | `Middleware/ExceptionMiddleware.cs` |
| `RoleAccessGuard` | `frontend/src/routes/RoleAccessGuard.jsx` |
| `AssignShiftModal` | `frontend/src/components/ShiftCalendar/AssignShiftModal.jsx` |
| `ShiftCalendarPage` | `frontend/src/pages/Shift/ShiftCalendarPage.jsx` |
| `mapEmployeeFromApi` | `frontend/src/mappers/apiMappers.js` |

---

*End of PROJECT_KNOWLEDGE_BASE.md — Source: WFIMS Attendance System codebase, schema `dbo`, branches `main` / `DEV-TEST`.*
