# Attendance System — Backend Architecture

ASP.NET Core 8 backend for the Enterprise Workforce Intelligence & Attendance Management System (WFIMS), structured using **Clean Architecture** (Onion Architecture).

## Solution Layout

```
backend/
├── AttendanceSystem.slnx          # Solution file
├── Directory.Build.props          # Shared MSBuild properties (net8.0)
├── global.json                    # SDK pin (8.x with roll-forward)
├── ARCHITECTURE.md                # This document
├── README.md                      # Build & run instructions
└── src/
    ├── AttendanceSystem.API/              # Presentation (Web API)
    ├── AttendanceSystem.Application/      # Use cases & abstractions
    ├── AttendanceSystem.Domain/           # Core domain model
    └── AttendanceSystem.Infrastructure/   # External concerns (EF, auth, etc.)
```

## Dependency Flow

Dependencies point **inward** only. Inner layers never reference outer layers.

```
┌─────────────────────────────────────────────────────────────┐
│                  AttendanceSystem.API                       │
│  Controllers · Middleware · Filters · Swagger · CORS      │
└──────────────────────────┬──────────────────────────────────┘
                           │ references
                           ▼
┌─────────────────────────────────────────────────────────────┐
│            AttendanceSystem.Infrastructure                  │
│  EF Core · Repositories · JWT · Email · External APIs       │
└──────────────────────────┬──────────────────────────────────┘
                           │ references
                           ▼
┌─────────────────────────────────────────────────────────────┐
│             AttendanceSystem.Application                    │
│  Commands/Queries · DTOs · Validators · Interfaces          │
└──────────────────────────┬──────────────────────────────────┘
                           │ references
                           ▼
┌─────────────────────────────────────────────────────────────┐
│               AttendanceSystem.Domain                       │
│  Entities · Value Objects · Enums · Domain Exceptions       │
│                    (no dependencies)                        │
└─────────────────────────────────────────────────────────────┘
```

### Project References

| Project | References |
|---------|------------|
| **Domain** | *(none)* |
| **Application** | Domain |
| **Infrastructure** | Application, Domain |
| **API** | Application, Infrastructure |

> **Rule:** The API must **not** reference Domain directly. Controllers delegate to Application abstractions; Infrastructure provides implementations at composition root (`Program.cs`).

## Layer Responsibilities

### AttendanceSystem.Domain

Pure business core with zero framework dependencies.

| Folder | Purpose |
|--------|---------|
| `Common/` | Shared base types (e.g. `Entity`, `AuditableEntity`, `ISoftDeletable`) |
| `Entities/` | Aggregate roots and entities mapped to `wf` schema tables |
| `ValueObjects/` | Immutable domain concepts (Email, DateRange, Money) |
| `Enums/` | Domain enumerations (LeaveStatus, AttendanceEventType) |
| `Exceptions/` | Domain-specific exception types |

### AttendanceSystem.Application

Application business rules orchestrated via use cases (CQRS with MediatR planned).

| Folder | Purpose |
|--------|---------|
| `Common/Behaviors/` | MediatR pipeline behaviors (validation, logging, transactions) |
| `Common/Interfaces/` | Repository and service abstractions (`IUnitOfWork`, `ICurrentUser`) |
| `Common/Models/` | Shared application models (PaginatedList, Result) |
| `Features/{Module}/` | Vertical slices per bounded context |
| `DependencyInjection.cs` | `AddApplication()` extension method |

**Feature modules** (aligned with frontend & database):

- Users, Roles, Employees, Departments
- Attendances, Leave, Shifts
- Notifications, Reports, Settings, AuditLogs

Each feature slice will contain:

```
Features/Employees/
├── Commands/
├── Queries/
├── DTOs/
├── Validators/
└── Mappings/
```

### AttendanceSystem.Infrastructure

Implements Application interfaces using concrete technologies.

| Folder | Purpose |
|--------|---------|
| `Persistence/Context/` | `ApplicationDbContext`, migrations |
| `Persistence/Configurations/` | EF Core fluent entity configurations |
| `Persistence/Repositories/` | Repository implementations |
| `Identity/` | JWT, password hashing, current user service |
| `Services/` | Email, file storage, Teams/SSO integrations |
| `DependencyInjection.cs` | `AddInfrastructure()` extension method |

**Database:** SQL Server 2022 — `WFIMS` database, `wf` schema (see `/database` scripts).

### AttendanceSystem.API

HTTP entry point and cross-cutting web concerns.

| Folder | Purpose |
|--------|---------|
| `Controllers/` | Thin REST controllers (one per module) |
| `Middleware/` | Exception handling, request logging |
| `Filters/` | Authorization and validation filters |
| `Extensions/` | WebApplication builder extensions |
| `Configuration/` | Options classes bound from `appsettings.json` |
| `Program.cs` | Composition root |

## Composition Root

`Program.cs` wires layers in order:

```csharp
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
```

Infrastructure registers DbContext, repositories, and identity services. Application registers MediatR handlers and validators. The API only knows about these extension methods.

## Cross-Cutting Concerns (Planned)

| Concern | Layer | Technology |
|---------|-------|------------|
| Authentication | Infrastructure + API | JWT Bearer |
| Authorization | Application + API | RBAC via permissions |
| Validation | Application | FluentValidation |
| Mapping | Application | AutoMapper / Mapster |
| Persistence | Infrastructure | EF Core 8 + SQL Server |
| Auditing | Infrastructure | Interceptors → `AuditLogs` |
| API Docs | API | Swagger / OpenAPI |

## Database Alignment

Domain entities will map to the existing SQL Server schema:

| Frontend Module | Application Feature | DB Tables |
|-----------------|---------------------|-----------|
| User Management | `Features/Users`, `Features/Roles` | Users, Roles, Permissions |
| Employees | `Features/Employees`, `Features/Departments` | Employees, Departments |
| Attendance | `Features/Attendances` | AttendanceRecords, AttendanceEvents |
| Leave | `Features/Leave` | LeaveRequests, LeaveBalances |
| Shift | `Features/Shifts` | ShiftTemplates, ShiftAssignments |
| Notifications | `Features/Notifications` | Notifications |
| Reports | `Features/Reports` | ReportDefinitions |
| Settings | `Features/Settings` | SystemSettings, Policies |
| Audit | `Features/AuditLogs` | AuditLogs |

## Next Implementation Phases

1. **Domain** — Entity classes and base abstractions
2. **Application** — MediatR, FluentValidation, repository interfaces
3. **Infrastructure** — EF Core DbContext, configurations, JWT auth
4. **API** — Controllers, middleware, RBAC authorization policies
5. **Integration** — Connect React frontend to API endpoints

## Conventions

- **Namespaces** mirror folder paths: `AttendanceSystem.Application.Features.Employees.Commands`
- **Naming:** `{Entity}Controller`, `{Action}{Entity}Command`, `{Entity}Dto`
- **IDs:** Use `PublicId` (GUID) in API contracts; `long` identity keys internal only
- **Soft delete:** Respect `IsDeleted` flags from database schema
- **Async:** All I/O-bound operations use `async`/`await`
