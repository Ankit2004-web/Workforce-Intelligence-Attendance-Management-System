using AttendanceSystem.Models.Common;
using AttendanceSystem.Handlers.Commands.Employees;
using AttendanceSystem.DTOs.Employees;
using AttendanceSystem.Handlers.Queries.Employees;
using AttendanceSystem.Authorization;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/employees")]
[Authorize]
public sealed class EmployeeController(IMediator mediator) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PaginatedResult<EmployeeDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<PaginatedResult<EmployeeDto>>>> GetEmployees(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        CancellationToken cancellationToken = default)
    {
        var result = await mediator.Send(
            new GetEmployeesQuery { PageNumber = pageNumber, PageSize = pageSize, Search = search },
            cancellationToken);

        return Ok(ApiResponse<PaginatedResult<EmployeeDto>>.FromResult(result));
    }

    [HttpGet("{publicId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<EmployeeDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<EmployeeDto>), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> GetEmployee(
        Guid publicId,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetEmployeeByIdQuery { PublicId = publicId }, cancellationToken);

        if (!result.IsSuccess)
        {
            return NotFound(ApiResponse<EmployeeDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<EmployeeDto>.Ok(result.Value!));
    }

    [HttpPost]
    [RequirePermission("employees:create")]
    [ProducesResponseType(typeof(ApiResponse<EmployeeDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<EmployeeDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> CreateEmployee(
        [FromBody] CreateEmployeeDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new CreateEmployeeCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<EmployeeDto>.Fail(result.Error!));
        }

        return CreatedAtAction(
            nameof(GetEmployee),
            new { publicId = result.Value!.PublicId },
            ApiResponse<EmployeeDto>.Ok(result.Value));
    }

    [HttpPut("{publicId:guid}")]
    [RequirePermission("employees:update")]
    [ProducesResponseType(typeof(ApiResponse<EmployeeDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<EmployeeDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> UpdateEmployee(
        Guid publicId,
        [FromBody] UpdateEmployeeDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(
            new UpdateEmployeeCommand { PublicId = publicId, Request = request },
            cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<EmployeeDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<EmployeeDto>.Ok(result.Value!));
    }

    [HttpPost("import")]
    [RequirePermission("employees:create")]
    [ProducesResponseType(typeof(ApiResponse<ImportEmployeesResultDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<ImportEmployeesResultDto>), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<ImportEmployeesResultDto>>> ImportEmployees(
        [FromBody] ImportEmployeesRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new ImportEmployeesCommand { Request = request }, cancellationToken);

        if (!result.IsSuccess)
        {
            return BadRequest(ApiResponse<ImportEmployeesResultDto>.Fail(result.Error!));
        }

        return Ok(ApiResponse<ImportEmployeesResultDto>.Ok(result.Value!));
    }
}
