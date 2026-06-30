using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Employees;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Employees;

public sealed class CreateEmployeeCommand : ICommand<EmployeeDto>, ITransactionalRequest
{
    public CreateEmployeeDto Request { get; init; } = new();
}

public sealed class CreateEmployeeCommandHandler(IEmployeeService employeeService)
    : IRequestHandler<CreateEmployeeCommand, Result<EmployeeDto>>
{
    public Task<Result<EmployeeDto>> Handle(
        CreateEmployeeCommand request,
        CancellationToken cancellationToken)
    {
        return employeeService.CreateEmployeeAsync(request.Request, cancellationToken);
    }
}

public sealed class UpdateEmployeeCommand : ICommand<EmployeeDto>, ITransactionalRequest
{
    public Guid PublicId { get; init; }

    public UpdateEmployeeDto Request { get; init; } = new();
}

public sealed class UpdateEmployeeCommandHandler(IEmployeeService employeeService)
    : IRequestHandler<UpdateEmployeeCommand, Result<EmployeeDto>>
{
    public Task<Result<EmployeeDto>> Handle(
        UpdateEmployeeCommand request,
        CancellationToken cancellationToken)
    {
        return employeeService.UpdateEmployeeAsync(request.PublicId, request.Request, cancellationToken);
    }
}
