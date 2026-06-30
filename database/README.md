# WFIMS Database — SQL Server 2022

Enterprise Workforce Intelligence & Attendance Management System database scripts.

## Quick Start

```powershell
# Using sqlcmd (adjust server instance as needed)
sqlcmd -S localhost -E -i "01_CreateDatabase.sql"
sqlcmd -S localhost -E -d WFIMS -i "02_Schema_Tables.sql"
sqlcmd -S localhost -E -d WFIMS -i "03_Indexes.sql"
sqlcmd -S localhost -E -d WFIMS -i "04_SeedData.sql"
```

Or use SSMS: open and execute scripts **01 → 04** in order.

## Script Inventory

| Script | Purpose |
|--------|---------|
| `00_RunAll.sql` | Master runner (SSMS `:r` includes) |
| `01_CreateDatabase.sql` | Create WFIMS database (dbo schema) |
| `02_Schema_Tables.sql` | 33 tables, PKs, FKs, CHECK constraints |
| `03_Indexes.sql` | 30+ non-clustered performance indexes |
| `04_SeedData.sql` | Sample data aligned with React frontend mocks |
| `11_MigrateWfSchemaToDbo.sql` | Move legacy `wf` schema objects to `dbo` |

## EF Core Migrations

Schema changes can be managed with EF Core (same as other team members):

```powershell
cd backend/AttendanceSystem
dotnet ef migrations add <MigrationName> --output-dir Data/Migrations
dotnet ef database update
```

Migration history is stored in **`dbo.__EFMigrationsHistory`**.

For databases originally created from SQL scripts, run **`12_EFMigrationsHistory_Baseline.sql`** once before using `dotnet ef database update`.

Initial baseline migration: `20260629101407_InitialCreate`

## Schema Summary

| Module | Tables |
|--------|--------|
| Organization | Departments, Locations, Teams, Employees, EmployeeTeams |
| Identity/RBAC | Users, Roles, UserRoles, Modules, PermissionActions, Permissions, RolePermissions, UserLoginActivities |
| Attendance | AttendanceRecords, AttendanceEvents, AttendanceCorrections |
| Leave | LeaveTypes, LeaveBalances, LeaveRequests, LeaveApprovalSteps |
| Shift | ShiftTemplates, ShiftAssignments, ShiftHolidays |
| Notifications | NotificationTypes, Notifications, UserNotificationPreferences |
| Reports | ReportDefinitions, ReportExecutions |
| Configuration | SystemSettings, AttendancePolicies, LeavePolicies, SecurityPolicies, IntegrationConfigurations |
| Audit | AuditLogs |

## Default Credentials (Seed)

- **Email:** `Ankit.Biswas@nmrk.com`
- **Username:** `admin`
- **Password:** `Admin@123` (placeholder hash — replace before production)

## ER Diagram

See [ER_DIAGRAM.md](./ER_DIAGRAM.md) for full entity relationship documentation.

## Production Notes

1. Update file paths in `01_CreateDatabase.sql` for your SQL Server data/log directories
2. Replace `@PasswordHash` placeholder in `04_SeedData.sql` with real hashed passwords
3. Encrypt sensitive values in `IntegrationConfigurations.ConfigurationJson`
4. Enable TDE and backup policies per organizational standards
5. Map ASP.NET JWT claims to `wf.Users.PublicId` and RBAC via `RolePermissions`

## Frontend Alignment

Schema maps to React frontend modules:

- `/users`, `/roles`, `/permissions` → Users, Roles, RolePermissions
- `/employees` → Employees, Departments
- `/attendance` → AttendanceRecords, AttendanceEvents
- `/leave` → LeaveRequests, LeaveBalances
- `/shift` → ShiftTemplates, ShiftAssignments
- `/notifications` → Notifications
- `/reports` → ReportDefinitions, ReportExecutions
- `/settings` → SystemSettings, Policies, IntegrationConfigurations
