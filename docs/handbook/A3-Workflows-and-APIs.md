# A3 — Workflows and API reference

Document A. Internal. 29 December 2026.

Shapes below are the contracts visible in controllers and services. They are not captured production payloads. No real employee names are used in examples.

## 1. API index

All JSON routes sit under the API host. Unless noted, the caller must send `Authorization: Bearer`. `[AllowAnonymous]` routes are marked open.

| Method | Path | Purpose | Auth | Source |
|---|---|---|---|---|
| GET | `/health` | Process is up | Open | `HealthController` |
| POST | `/api/auth/login` | Password sign-in | Open | `AuthController` |
| POST | `/api/auth/refresh` | New access token | Open, refresh token body | `AuthController` |
| POST | `/api/auth/forgot-password` | Start reset | Open | `AuthController` |
| POST | `/api/auth/reset-password` | Finish reset | Open | `AuthController` |
| POST | `/api/auth/change-password` | Change while signed in | Bearer | `AuthController` |
| GET | `/api/auth/me` | Current profile | Bearer | `AuthController` |
| GET | `/api/auth/sso-config` | Public SSO flags and client ids | Open | `AuthController` |
| POST | `/api/auth/google` | Exchange Google code | Open | `AuthController` |
| POST | `/api/auth/microsoft` | Exchange Microsoft code | Open | `AuthController` |
| GET | `/api/users` | Paged users | `users:read` | `UserController` |
| GET | `/api/users/{publicId}` | One user | `users:read` | `UserController` |
| POST | `/api/users` | Create user | Roles Admin, HR, Manager | `UserController` |
| PUT | `/api/users/{publicId}` | Update user | Roles Admin, HR | `UserController` |
| PATCH | `/api/users/{publicId}/status` | Lock or activate | Roles Admin, HR | `UserController` |
| GET | `/api/employees` | Paged employees | Signed in | `EmployeeController` |
| GET | `/api/employees/{publicId}` | One employee | Signed in | `EmployeeController` |
| POST | `/api/employees` | Create employee | `employees:create` | `EmployeeController` |
| PUT | `/api/employees/{publicId}` | Update employee | `employees:update` | `EmployeeController` |
| POST | `/api/employees/import` | Bulk import | `employees:create` | `EmployeeController` |
| POST | `/api/attendance/check-in` | Punch in | Bearer | `AttendanceController` |
| POST | `/api/attendance/check-out` | Punch out | Bearer | `AttendanceController` |
| POST | `/api/attendance/break-start` | Start break | Bearer | `AttendanceController` |
| POST | `/api/attendance/break-end` | End break | Bearer | `AttendanceController` |
| GET | `/api/attendance/today/{employeePublicId}` | Today, or 404 if none | Bearer | `AttendanceController` |
| GET | `/api/attendance/history` | Organization history | Bearer | `AttendanceController` |
| GET | `/api/attendance/history/{employeePublicId}` | One person | Bearer | `AttendanceController` |
| GET | `/api/attendance/corrections/pending` | Queue | `attendance:approve` | `AttendanceController` |
| POST | `/api/attendance/corrections/{publicId}/approve` | Accept | `attendance:approve` | `AttendanceController` |
| POST | `/api/attendance/corrections/{publicId}/reject` | Reject | `attendance:approve` | `AttendanceController` |
| POST | `/api/leave/requests` | Apply | Bearer | `LeaveController` |
| GET | `/api/leave/requests/all` | All requests | Bearer | `LeaveController` |
| GET | `/api/leave/requests/{employeePublicId}` | One person | Bearer | `LeaveController` |
| GET | `/api/leave/requests/pending` | Queue | `leave:approve` | `LeaveController` |
| GET | `/api/leave/balance/{employeePublicId}` | Balances | Bearer | `LeaveController` |
| POST | `/api/leave/requests/{publicId}/approve` | Accept | `leave:approve` | `LeaveController` |
| POST | `/api/leave/requests/{publicId}/reject` | Reject | `leave:approve` | `LeaveController` |
| GET | `/api/leave-policies/published` | Current policy | Bearer | `LeaveController` |
| PUT | `/api/leave-policies/published` | Update policy | Roles Admin, HR | `LeaveController` |
| PUT | `/api/leave-policies/published/rules` | Update rules | Roles Admin, HR | `LeaveController` |
| GET | `/api/shifts` | Templates | Bearer | `ShiftController` |
| GET | `/api/shifts/{publicId}` | One template | Bearer | `ShiftController` |
| GET | `/api/shifts/assignments` | Assignments | Bearer | `ShiftController` |
| POST | `/api/shifts/assignments` | Assign | Roles Admin, HR, Manager | `ShiftController` |
| GET | `/api/shifts/calendar` | Month view | Bearer | `ShiftController` |
| GET | `/api/notifications/me` | Inbox | Bearer | `NotificationController` |
| PATCH | `/api/notifications/{publicId}/read` | Mark one | Bearer | `NotificationController` |
| PATCH | `/api/notifications/read-all` | Mark all | Bearer | `NotificationController` |
| PATCH | `/api/notifications/{publicId}/archive` | Archive | Bearer | `NotificationController` |
| GET | `/api/notifications/preferences` | Preferences | Bearer | `NotificationController` |
| PUT | `/api/notifications/preferences` | Save preferences | Bearer | `NotificationController` |
| GET | `/api/roles` | List roles | Bearer | `RoleController` |
| GET | `/api/roles/{publicId}` | One role | Bearer | `RoleController` |
| GET | `/api/roles/{publicId}/permissions` | Role grants | Bearer | `RoleController` |
| POST | `/api/roles` | Create role | Role Admin | `RoleController` |
| PUT | `/api/roles/{publicId}` | Update role | Role Admin | `RoleController` |
| GET | `/api/permissions/matrix` | Full matrix | Roles Admin, HR | `PermissionController` |
| PUT | `/api/permissions/matrix` | Update matrix | Role Admin | `PermissionController` |
| PUT | `/api/permissions/matrix/batch` | Batch update | Role Admin | `PermissionController` |
| GET | `/api/settings` | Settings list | Roles Admin, HR | `SettingsController` |
| PUT | `/api/settings` | Update | Roles Admin, HR | `SettingsController` |
| PUT | `/api/settings/batch` | Batch update | Roles Admin, HR | `SettingsController` |
| POST | `/api/settings/teams/test` | Test webhook | Roles Admin, HR | `SettingsController` |
| GET | `/api/reports` | Report definitions | Bearer | `ReportController` |
| GET | `/api/audit/recent` | Recent audit | Bearer | `AuditController` |
| GET | `/api/lookup/departments` | Dropdown | Bearer | `LookupController` |
| GET | `/api/lookup/locations` | Dropdown | Bearer | `LookupController` |
| GET | `/api/lookup/leave-types` | Dropdown | Bearer | `LookupController` |
| GET | `/api/test/auth` | Token smoke test | Bearer | `TestAuthController` |

Approve and reject paths for leave follow the controller’s `…/approve` and `…/reject` actions on the request id. If a client calls the wrong path, the response is 404. Frontend services in `leaveService.js` and `attendanceService.js` are the client contract to trust.

Envelope: `{ success, data, message, errors }`. List endpoints add paging fields consumed as `items` and `totalCount` by the frontend mappers. Page size for users and employees is clamped to 500.

Errors: 401 clears the browser session. 403 means the role or permission claim does not match. 404 on today’s attendance means no punch yet. Validation failures return the FluentValidation messages when the request went through MediatR. Service `Result.Failure` becomes a failed `ApiResponse` without a stack trace.

## 2. Walkthrough — password login

1. User opens `/login` (`LoginPage.jsx`).
2. Submits username or email, plus password.
3. `AuthContext.login` calls `authService.login`.
4. `POST /api/auth/login`. Body includes the identifier and optional `requiredRoleCode`. The mounted login page does not send a required role. `RoleLoginPage.jsx` would, but it is not routed.
5. `AuthService.LoginAsync` loads the user, checks BCrypt, lock, and status.
6. `JwtTokenService.GenerateTokens` builds access and refresh tokens.
7. Browser stores `wfm_auth_session` and opens `getDashboardRouteForRole`.
8. Failure: same message for unknown user and bad password, so the form does not reveal which one failed. Too many failures set `LockedUntil`.

## 3. Walkthrough — check-in

1. `/attendance` renders `AttendanceDashboardPage.jsx`.
2. It loads `GET /api/attendance/today/{employeePublicId}`. A 404 becomes an empty today state.
3. Check-in calls `POST /api/attendance/check-in`.
4. `AttendanceService` rejects the punch when approved leave covers the date.
5. Otherwise it writes an `AttendanceRecords` row and a check-in `AttendanceEvents` row.
6. The page reloads today and shows the new status.
7. History reads `GET /api/attendance/history/{employeePublicId}`.

## 4. Walkthrough — apply leave

1. `/leave/apply` (`ApplyLeavePage.jsx`) loads balance and leave types.
2. `GET /api/leave/balance/{id}` runs `WorkforceContinuity` first, so a missing year row can be created on read.
3. Available days use `CompanyLeavePolicy.GetAccruedEntitlement` against that row.
4. Submit `POST /api/leave/requests`.
5. `LeaveEntitlementService.ValidateRequestAsync` checks type, dates, and remaining days.
6. A `LeaveRequests` row is stored as Pending. `LeaveNotificationService` can email the manager when mail is configured.
7. An approver opens `/leave/approval`, which employees cannot open, and posts approve or reject.
8. After approval, punches on those dates fail.

## 5. Walkthrough — add user and notify

Described as a business journey in A1. File chain:

`UsersPage.jsx` → `userService.js` → `UserController.CreateUser` → `UserService.CreateUserAsync` → `Employees` insert → `WorkforceContinuity.EnsureAsync` → `WorkforceAnnouncements.NotifyUserAddedAsync` → `Notifications` rows → browser event `wfm:employees-updated` → `EmployeeListPage.jsx` and the three manager-side dashboards.

Notification open path: `NotificationCard.jsx` reads the route, checks `canAccessPath`, navigates, and marks read when the id is a real row.

## 6. Walkthrough — Google

1. Login page calls `GET /api/auth/sso-config`.
2. If Google is enabled, the page starts the provider redirect and stores the PKCE verifier in `sessionStorage`.
3. `/auth/google/callback` (`GoogleCallbackPage.jsx`) posts the code, verifier, and redirect URI to `POST /api/auth/google`.
4. `GoogleSsoService` rejects unknown redirect URIs, exchanges the code, and checks the identity token audience.
5. `LoginWithExternalEmailAsync` loads by email or provisions a new employee.
6. The same session object is saved. The password field is never compared.

Microsoft uses the same shape with `MicrosoftSsoService` and `/auth/microsoft/callback`.

## 7. State after the response

| Store | What it holds | Cleared when |
|---|---|---|
| `wfm_auth_session` | Token, refresh token, user, expiry | Logout or 401 |
| `wfm_remember_username` | Last username if chosen | User clears it |
| `wfm_profile_overrides` | Theme, language | Profile changes |
| Employee list cache | Last directory page | Create user or create employee |
| Notification context | Inbox for this layout session | Unmount of main layout; errors do not wipe the list |

## 8. Files that participate most often

| Concern | Files |
|---|---|
| HTTP from the browser | `frontend/src/services/apiClient.js`, each `*Service.js` |
| Route guard | `frontend/src/routes/RoleAccessGuard.jsx`, `frontend/src/config/roleAccess.js` |
| Token | `backend/AttendanceSystem/Helpers/Identity/JwtTokenService.cs` |
| Rules | `Services/Implementations/*Service.cs` |
| Tables | `Data/ApplicationDbContext.cs`, `Data/Configurations/` |
| Cloud seed | `Configuration/PostgresBootstrap.cs`, `Configuration/WorkforceContinuity.cs` |
