# WFIMS Business Rules (Change Request)

This document describes the business rules implemented as part of the Employee Management System change request.

## Roles and Authentication

The **Super Admin** role has been removed. The system supports four roles only:

| Role | Portal URL | Test username | Test password |
|------|------------|---------------|---------------|
| Admin | `/admin/login` | `admin` | `Admin@123` |
| HR | `/hr/login` | `hr` | `Hr@123` |
| Manager | `/manager/login` | `manager` | `Manager@123` |
| Employee | `/employee/login` | `employee` | `Employee@123` |

- Portal login accepts **username** (or email) and validates the user holds the role required by that portal (`RequiredRoleCode` on `POST /api/auth/login`).
- Passwords are stored as **BCrypt hashes** in the database; seed credentials are for development only.

### Employee portal navigation

When logged in as **Employee**, the sidebar shows:

- Dashboard
- Employees (view directory — no add/edit)
- Attendance (check-in, history — disabled while on approved leave)
- Leave (apply and history — no approval)
- Settings

Notifications, Reports, and Administration are hidden. Direct URL access to restricted pages redirects to the employee dashboard.

## Employee Management

### Employment Type

Each employee has an `EmploymentType` with allowed values:

- Intern
- Full-Time
- Part-Time
- Contract
- Consultant

Admin and HR users can create and update this field via the Employee Management APIs and UI.

### Working Shift

Shift management is **no longer a separate module**. Each employee record includes:

- `WorkingShiftTemplateId` — foreign key to `dbo.ShiftTemplates`
- `WorkingShiftDisplay` — formatted as `{TemplateName} ({StartTime} - {EndTime})`

Example: `General Shift (09:00 AM - 06:00 PM)` for IT and Engineering; `General Shift (03:00 PM - 12:00 AM)` for Graphics; `General Shift (10:00 AM - 07:00 PM)` for other departments.

Shift templates remain in the database for reference; assignment is managed on the employee record.

## Leave and Attendance

### Approved leave blocks attendance

Before check-in, check-out, or any attendance record creation, the system verifies whether the employee has **approved leave** covering the attendance date.

**Rule:** If `LeaveRequest.Status = Approved` and `StartDate <= date <= EndDate`, attendance actions are rejected.

**API behavior (`AttendanceService`):**

- `CheckInAsync` — returns failure: *"Attendance is disabled while you are on approved leave for this date."*
- `CheckOutAsync` — same validation

**Frontend (mock UI):** Attendance sidebar and personal attendance pages are disabled for the signed-in user (any role: Employee, Admin, HR, Manager) when `hasApprovedLeaveOnDate(today)` is true for that user.

**Example:**

- Leave: 01-Aug-2026 to 05-Aug-2026 (Approved)
- Result: No check-in/check-out/submission for those dates

## Leave Policy (Configurable Foundation)

Leave limits are **not hardcoded** in application logic. Configuration is stored in:

### `dbo.LeavePolicies`

Published policy header (version, carry-forward rules, approval levels, legacy summary fields).

### `dbo.LeavePolicyRules`

Per leave-type rules managed by Admin/HR:

| Field | Purpose |
|-------|---------|
| `LeaveTypeCode` | e.g. `SICK`, `CASUAL`, `EARNED` |
| `LeaveTypeName` | Display name |
| `MaxDaysPerYear` | Nullable — limits to be configured later |
| `IsActive` | Enable/disable rule |
| `DisplayOrder` | UI ordering |

**APIs:**

- `GET /api/leave-policies/published` — read current published policy and rules
- `PUT /api/leave-policies/published/rules` — update rule configuration (Admin/HR)

Future enforcement (e.g. Sick Leave max 2 days) will use these rules when limits are defined.

## Database Migration

For existing databases, run:

```sql
-- database/05_ChangeRequest_Migration.sql
```

Fresh installs use updated `02_Schema_Tables.sql` and `04_SeedData.sql`.

## Removed Features

- **Shift Management** sidebar/module and RBAC module `shift`
- **Super Admin** role and all associated permissions
