# Enterprise Workforce Intelligence — Entity Relationship Model

## Overview

Database: **WFIMS** (Workforce Intelligence & Management System)  
Platform: **SQL Server 2022**  
Design: Normalized OLTP schema with RBAC, audit trail, soft-delete, and temporal policy versioning.

---

## Entity Groups

### 1. Organization & Workforce

```
Departments (1) ──< (N) Employees
Locations   (1) ──< (N) Employees
Employees   (1) ──< (N) Employees          [ManagerId self-reference]
Teams       (N) >──< (N) Employees         [EmployeeTeams junction]
```

| Entity | Purpose |
|--------|---------|
| **Departments** | Organizational units (Engineering, HR, Finance, …) |
| **Locations** | Physical / remote work locations |
| **Teams** | Cross-functional team groupings |
| **Employees** | Workforce master record; links to User account |
| **EmployeeTeams** | Many-to-many employee ↔ team assignment |

---

### 2. Identity, RBAC & Security

```
Users (1) ──< (N) UserRoles >── (N) Roles
Roles (1) ──< (N) RolePermissions >── (N) Permissions
Permissions (N) >── (1) Modules
Permissions (N) >── (1) PermissionActions
Users (1) ──< (N) UserLoginActivities
```

| Entity | Purpose |
|--------|---------|
| **Users** | Authentication identity (username, email, password hash, MFA) |
| **Roles** | Employee, Manager, HR, Admin, Super Admin |
| **UserRoles** | User ↔ role assignment with effective dates |
| **Modules** | Application modules (Dashboard, Attendance, Leave, …) |
| **PermissionActions** | CRUD + Approve + Export |
| **Permissions** | Module + Action composite permission |
| **RolePermissions** | Role ↔ permission grant matrix |
| **UserLoginActivities** | Sign-in audit trail |

---

### 3. Attendance

```
Employees (1) ──< (N) AttendanceRecords (1) ──< (N) AttendanceEvents
AttendanceRecords (1) ──< (N) AttendanceCorrections
ShiftTemplates (1) ──< (N) AttendanceRecords   [optional shift context]
```

| Entity | Purpose |
|--------|---------|
| **AttendanceRecords** | One row per employee per calendar day (summary) |
| **AttendanceEvents** | Check-in, check-out, break start/end events |
| **AttendanceCorrections** | Correction / approval workflow |

---

### 4. Leave Management

```
LeaveTypes (1) ──< (N) LeaveRequests
LeaveTypes (1) ──< (N) LeaveBalances
Employees  (1) ──< (N) LeaveRequests
Employees  (1) ──< (N) LeaveBalances
LeaveRequests (1) ──< (N) LeaveApprovalSteps
```

| Entity | Purpose |
|--------|---------|
| **LeaveTypes** | Annual, Sick, Personal, Maternity, Unpaid, … |
| **LeaveRequests** | Leave application with status workflow |
| **LeaveBalances** | Entitlement per employee / type / year |
| **LeaveApprovalSteps** | Multi-level approval history |

---

### 5. Shift Management

```
ShiftTemplates (1) ──< (N) ShiftAssignments >── (N) Employees
ShiftHolidays   [organization calendar]
```

| Entity | Purpose |
|--------|---------|
| **ShiftTemplates** | Morning, Evening, Night, General shift definitions |
| **ShiftAssignments** | Employee shift schedule for date ranges |
| **ShiftHolidays** | Organization holidays affecting scheduling |

---

### 6. Notifications

```
NotificationTypes (1) ──< (N) Notifications >── (N) Users [RecipientUserId]
Users (1) ──< (N) UserNotificationPreferences
```

| Entity | Purpose |
|--------|---------|
| **NotificationTypes** | Check-In Reminder, Leave Approved, Security Alert, … |
| **Notifications** | In-app / email / Teams notification instances |
| **UserNotificationPreferences** | Per-user channel preferences |

---

### 7. Reports

```
ReportDefinitions (1) ──< (N) ReportExecutions
Users (1) ──< (N) ReportExecutions
```

| Entity | Purpose |
|--------|---------|
| **ReportDefinitions** | Attendance, Leave, Workforce Analytics templates |
| **ReportExecutions** | Generated report history (export metadata) |

---

### 8. Configuration & Audit

```
AttendancePolicies   [versioned policy rows]
LeavePolicies        [versioned policy rows]
SecurityPolicies     [versioned policy rows]
SystemSettings       [key-value configuration]
IntegrationConfigs   [SSO, Teams webhook]
AuditLogs            [cross-cutting change log]
```

---

## Key Relationships Summary

| From | To | Cardinality | FK Column |
|------|-----|-------------|-----------|
| Employees | Departments | N:1 | DepartmentId |
| Employees | Locations | N:1 | LocationId |
| Employees | Employees | N:1 | ManagerId |
| Employees | Users | 1:1 | UserId |
| Users | UserRoles | 1:N | UserId |
| Roles | RolePermissions | 1:N | RoleId |
| Employees | AttendanceRecords | 1:N | EmployeeId |
| AttendanceRecords | AttendanceEvents | 1:N | AttendanceRecordId |
| Employees | LeaveRequests | 1:N | EmployeeId |
| Employees | ShiftAssignments | 1:N | EmployeeId |
| Users | Notifications | 1:N | RecipientUserId |

---

## Design Conventions

- **Primary keys**: `BIGINT IDENTITY` on all transactional tables
- **External references**: `UniqueIdentifier` `PublicId` with `DEFAULT NEWSEQUENTIALID()` for API exposure
- **Audit columns**: `CreatedAt`, `CreatedByUserId`, `UpdatedAt`, `UpdatedByUserId`
- **Soft delete**: `IsDeleted`, `DeletedAt`, `DeletedByUserId` where applicable
- **Concurrency**: `RowVersion TIMESTAMP` on high-churn tables
- **Constraints**: `CHECK` for status enums; `UNIQUE` on natural keys (EmployeeCode, Username, Email)

---

## Script Execution Order

1. `01_CreateDatabase.sql`
2. `02_Schema_Tables.sql`
3. `03_Indexes.sql`
4. `04_SeedData.sql`

Or run: `00_RunAll.sql`
