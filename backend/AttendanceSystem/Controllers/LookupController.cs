using AttendanceSystem.DTOs.Lookup;
using AttendanceSystem.Helpers.Leave;
using AttendanceSystem.Models.Common;
using AttendanceSystem.Models.Entities;
using AttendanceSystem.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AttendanceSystem.Controllers;

[ApiController]
[Route("api/lookup")]
[Authorize]
public sealed class LookupController(
    IDepartmentRepository departmentRepository,
    IRepository<Location> locationRepository,
    IRepository<LeaveType> leaveTypeRepository) : ControllerBase
{
    [HttpGet("departments")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LookupItemDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LookupItemDto>>>> GetDepartments(
        CancellationToken cancellationToken)
    {
        var items = await departmentRepository.Query()
            .Where(d => d.IsActive)
            .OrderBy(d => d.DepartmentName)
            .Select(d => new LookupItemDto
            {
                PublicId = d.PublicId,
                Code = d.DepartmentCode,
                Name = d.DepartmentName,
            })
            .ToListAsync(cancellationToken);

        return Ok(ApiResponse<IReadOnlyList<LookupItemDto>>.Ok(items));
    }

    [HttpGet("locations")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LookupItemDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LookupItemDto>>>> GetLocations(
        CancellationToken cancellationToken)
    {
        var items = await locationRepository.Query()
            .Where(l => l.IsActive)
            .OrderBy(l => l.LocationName)
            .Select(l => new LookupItemDto
            {
                PublicId = l.PublicId,
                Code = l.LocationCode,
                Name = l.LocationName,
            })
            .ToListAsync(cancellationToken);

        return Ok(ApiResponse<IReadOnlyList<LookupItemDto>>.Ok(items));
    }

    [HttpGet("leave-types")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<LeaveTypeLookupDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<LeaveTypeLookupDto>>>> GetLeaveTypes(
        CancellationToken cancellationToken)
    {
        var items = await leaveTypeRepository.Query()
            .Where(lt => lt.IsActive)
            .OrderBy(lt => lt.LeaveTypeName)
            .Select(lt => new LeaveTypeLookupDto
            {
                LeaveTypeCode = lt.LeaveTypeCode,
                LeaveTypeName = lt.LeaveTypeName,
            })
            .ToListAsync(cancellationToken);

        var filtered = items
            .Where(item =>
            {
                var canonical = CompanyLeavePolicy.NormalizeLeaveTypeCode(item.LeaveTypeCode);
                return canonical is null || CompanyLeavePolicy.IsCanonicalLeaveTypeCode(item.LeaveTypeCode);
            })
            .ToList();

        return Ok(ApiResponse<IReadOnlyList<LeaveTypeLookupDto>>.Ok(filtered));
    }
}
