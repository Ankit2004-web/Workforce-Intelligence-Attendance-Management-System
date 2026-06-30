using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Employees;

namespace AttendanceSystem.Services.Interfaces;

public interface IEmployeeService
{
    Task<Result<PaginatedResult<EmployeeDto>>> GetEmployeesAsync(
        int pageNumber,
        int pageSize,
        string? search = null,
        CancellationToken cancellationToken = default);

    Task<Result<EmployeeDto>> GetEmployeeByIdAsync(
        Guid publicId,
        CancellationToken cancellationToken = default);

    Task<Result<PaginatedResult<EmployeeDto>>> GetEmployeesByDepartmentAsync(
        Guid departmentPublicId,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default);

    Task<Result<EmployeeDto>> CreateEmployeeAsync(
        CreateEmployeeDto request,
        CancellationToken cancellationToken = default);

    Task<Result<EmployeeDto>> UpdateEmployeeAsync(
        Guid publicId,
        UpdateEmployeeDto request,
        CancellationToken cancellationToken = default);

    Task<Result<ImportEmployeesResultDto>> ImportEmployeesAsync(
        ImportEmployeesRequestDto request,
        CancellationToken cancellationToken = default);
}
