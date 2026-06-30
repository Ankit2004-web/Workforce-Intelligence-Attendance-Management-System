# WFIMS Backend

ASP.NET Core Web API for the Workforce Intelligence & Attendance Management System.

## Stack

- .NET 10 / ASP.NET Core Web API
- Entity Framework Core 10 + SQL Server
- JWT authentication + refresh tokens
- MediatR + FluentValidation
- Swagger / OpenAPI

## Quick start

```powershell
cd backend/AttendanceSystem
dotnet restore
dotnet run --urls http://localhost:5000
```

- **API:** http://localhost:5000
- **Health:** http://localhost:5000/health
- **Swagger:** http://localhost:5000/swagger (Development only)

## Project layout

The active API lives in **`AttendanceSystem/`** (single unified project):

| Folder | Purpose |
|--------|---------|
| `Controllers/` | HTTP endpoints |
| `Services/` | Business logic |
| `Repositories/` | EF Core data access |
| `Models/` | Database entities & enums |
| `DTOs/` | API contracts |
| `Data/` | DbContext & EF configurations |
| `Handlers/` | MediatR commands & queries |
| `Validators/` | FluentValidation rules |
| `Middleware/` | Exception handling, JWT setup |
| `Configuration/` | Dependency injection |

See [STRUCTURE.md](./STRUCTURE.md) for the full folder guide and request flow.

## Configuration

Edit `AttendanceSystem/appsettings.json`:

| Setting | Description |
|---------|-------------|
| `ConnectionStrings:DefaultConnection` | WFIMS SQL Server / LocalDB |
| `Cors:AllowedOrigins` | Frontend URLs (e.g. `http://localhost:5173`) |
| `Jwt:SecretKey` | Token signing key (use Azure Key Vault in production) |

## Solution

```powershell
cd backend
dotnet build AttendanceSystem.slnx
dotnet run --project AttendanceSystem/AttendanceSystem.csproj
```

## Tools

`tools/HashGenerator/` — utility to generate BCrypt password hashes for seed data.

## Related

- Frontend: `../frontend/`
- Database scripts: `../database/`
