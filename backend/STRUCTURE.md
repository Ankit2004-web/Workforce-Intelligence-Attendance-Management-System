# Backend Project Structure

The backend lives in **`backend/AttendanceSystem/`** as a single ASP.NET Core Web API project. This layout mirrors a professional ASP.NET Core solution and is organized by responsibility so new developers can find code quickly.

## How to run

```bash
cd backend/AttendanceSystem
dotnet run
```

Or from the solution:

```bash
cd backend
dotnet build AttendanceSystem.slnx
dotnet run --project AttendanceSystem/AttendanceSystem.csproj
```

## EF Core migrations

Migration files live in `Data/Migrations/`. History table: **`dbo.__EFMigrationsHistory`**.

```bash
cd backend/AttendanceSystem
dotnet ef migrations add <Name> --output-dir Data/Migrations
dotnet ef database update
```

Existing SQL-script databases: run `database/12_EFMigrationsHistory_Baseline.sql` once before the first `database update`.

---

## Folder tree

```
backend/AttendanceSystem/
│
├── Controllers/
│   ├── AuthController.cs
│   ├── EmployeeController.cs
│   ├── AttendanceController.cs
│   ├── LeaveController.cs
│   ├── ShiftController.cs
│   ├── ReportController.cs
│   ├── HealthController.cs
│   └── TestAuthController.cs
│
├── DTOs/
│   ├── Auth/
│   ├── Employees/
│   ├── Attendance/
│   ├── Leave/
│   ├── LeavePolicies/
│   ├── Shifts/
│   ├── Reports/
│   ├── Notifications/
│   ├── Roles/
│   ├── Settings/
│   └── Users/
│
├── Models/
│   ├── Entities/          # Database entity classes (Employee, Leave, Attendance, …)
│   ├── Enums/             # Status and type enumerations
│   └── Common/            # BaseEntity, ApiResponse, Result, shared primitives
│
├── Data/
│   ├── ApplicationDbContext.cs
│   ├── Configurations/    # EF Core entity mappings (Fluent API)
│   └── Extensions/        # DbContext helper extensions
│
├── Services/
│   ├── Interfaces/        # Service contracts (IAuthService, IEmployeeService, …)
│   └── Implementations/   # Business logic implementations
│
├── Repositories/
│   ├── Interfaces/        # Data-access contracts
│   └── Implementations/   # EF Core repository implementations + UnitOfWork
│
├── Handlers/
│   ├── Commands/          # MediatR write handlers (CreateEmployee, CheckIn, …)
│   └── Queries/           # MediatR read handlers (GetEmployees, GetLeaveRequests, …)
│
├── Validators/            # FluentValidation rules for commands/queries
│
├── Middleware/
│   ├── ExceptionMiddleware.cs
│   ├── AuthenticationExtensions.cs   # JWT + Swagger setup
│   └── Behaviors/                    # MediatR pipeline (validation, logging, transactions)
│
├── Helpers/
│   ├── Constants/         # Role codes, module codes, field lengths, etc.
│   ├── Identity/          # JWT token service, password hasher, current user
│   ├── Mappings/          # Entity ↔ DTO mappers
│   └── ValidationResultFactory.cs
│
├── Configuration/         # DI registration (AddApplicationServices, AddInfrastructureServices)
│
├── Properties/
├── Program.cs
├── GlobalUsings.cs
├── appsettings.json
└── appsettings.Development.json
```

---

## Folder guide (for beginners)

| Folder | Purpose |
|--------|---------|
| **Controllers/** | HTTP entry points. Controllers receive requests, call MediatR or services, and return `ApiResponse<T>` JSON. Keep controllers thin — no business rules here. |
| **DTOs/** | Data Transfer Objects — shapes of data sent to/from the API. Grouped by feature (Auth, Leave, Employees, …). Never expose database entities directly to clients. |
| **Models/Entities/** | Classes that map to database tables (Employee, LeaveRequest, Attendance, Role, …). |
| **Models/Enums/** | Strongly typed status values (e.g. `LeaveRequestStatus`, `EmploymentType`). |
| **Models/Common/** | Shared building blocks: `BaseEntity`, `ApiResponse<T>`, `Result<T>`, pagination types. |
| **Data/** | Entity Framework Core setup. `ApplicationDbContext` is the database session; `Configurations/` define table/column rules. |
| **Services/Interfaces/** | Contracts describing what each service can do. Controllers and handlers depend on interfaces, not concrete classes. |
| **Services/Implementations/** | Business logic — validation rules, orchestration, and domain operations (approve leave, check-in, login, …). |
| **Repositories/Interfaces/** | Data-access abstractions (`IEmployeeRepository`, `IUnitOfWork`, …). |
| **Repositories/Implementations/** | EF Core queries and persistence. Repositories talk to the database; services talk to repositories. |
| **Handlers/** | MediatR command/query handlers. Used when a request follows the CQRS pattern (send command → handler → service). |
| **Validators/** | FluentValidation classes that run before handlers execute (required fields, date ranges, etc.). |
| **Middleware/** | Cross-cutting HTTP concerns: global exception handling, JWT authentication helpers, and MediatR pipeline behaviors. |
| **Helpers/** | Reusable utilities that don't belong in a single feature — JWT helpers, password hashing, constants, DTO mappers. |
| **Configuration/** | Dependency injection wiring — registers services, repositories, MediatR, and EF Core in one place. |
| **Program.cs** | Application startup: builds the host, registers services, configures middleware pipeline, runs the API. |

---

## Request flow (typical)

```
HTTP Request
    → Controller
        → MediatR Command/Query  (optional)
            → ValidationBehavior (FluentValidation)
            → Handler
                → Service
                    → Repository
                        → ApplicationDbContext / SQL Server
    ← ApiResponse<T> JSON
```

Some controller actions call services directly (e.g. attendance history) when MediatR is not needed.

---

## API routes (main controllers)

| Controller | Base route | Examples |
|------------|------------|----------|
| AuthController | `api/auth` | Login, refresh token, current user |
| EmployeeController | `api/employees` | List, get, create, update employees |
| AttendanceController | `api/attendance` | Check-in, check-out, today, history |
| LeaveController | `api/leave/*`, `api/leave-policies/*` | Leave requests, balance, approve/reject, policy rules |
| ShiftController | `api/shifts` | Read-only shift templates for employee assignment |
| ReportController | `api/reports` | Available report definitions |
