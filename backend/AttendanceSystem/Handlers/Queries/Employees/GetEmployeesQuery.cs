using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Employees;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Employees;

public sealed class GetEmployeesQuery : IQuery<PaginatedResult<EmployeeDto>>
{
    public int PageNumber { get; init; } = 1;

    public int PageSize { get; init; } = 10;

    public string? Search { get; init; }
}

public sealed class GetEmployeesQueryHandler(IEmployeeService employeeService)
    : IRequestHandler<GetEmployeesQuery, Result<PaginatedResult<EmployeeDto>>>
{
    public Task<Result<PaginatedResult<EmployeeDto>>> Handle(
        GetEmployeesQuery request,
        CancellationToken cancellationToken)
    {
        return employeeService.GetEmployeesAsync(
            request.PageNumber,
            request.PageSize,
            request.Search,
            cancellationToken);
    }
}

public sealed class GetEmployeeByIdQuery : IQuery<EmployeeDto>
{
    public Guid PublicId { get; init; }
}

public sealed class GetEmployeeByIdQueryHandler(IEmployeeService employeeService)
    : IRequestHandler<GetEmployeeByIdQuery, Result<EmployeeDto>>
{
    public Task<Result<EmployeeDto>> Handle(
        GetEmployeeByIdQuery request,
        CancellationToken cancellationToken)
    {
        return employeeService.GetEmployeeByIdAsync(request.PublicId, cancellationToken);
    }
}
