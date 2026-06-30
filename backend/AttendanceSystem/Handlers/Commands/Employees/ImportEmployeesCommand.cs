using AttendanceSystem.DTOs.Employees;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Services.Interfaces;
using MediatR;

namespace AttendanceSystem.Handlers.Commands.Employees;

public sealed class ImportEmployeesCommand : ICommand<ImportEmployeesResultDto>, ITransactionalRequest
{
    public ImportEmployeesRequestDto Request { get; init; } = new();
}

public sealed class ImportEmployeesCommandHandler(IEmployeeService employeeService)
    : IRequestHandler<ImportEmployeesCommand, Result<ImportEmployeesResultDto>>
{
    public Task<Result<ImportEmployeesResultDto>> Handle(
        ImportEmployeesCommand request,
        CancellationToken cancellationToken)
    {
        return employeeService.ImportEmployeesAsync(request.Request, cancellationToken);
    }
}
