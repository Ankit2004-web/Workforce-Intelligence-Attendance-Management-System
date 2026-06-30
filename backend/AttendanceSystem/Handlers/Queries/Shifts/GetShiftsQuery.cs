using AttendanceSystem.Services.Interfaces;
using AttendanceSystem.Models.Common;
using AttendanceSystem.DTOs.Shifts;
using AttendanceSystem.Services.Implementations;
using MediatR;

namespace AttendanceSystem.Handlers.Queries.Shifts;

public sealed class GetShiftsQuery : IQuery<IReadOnlyList<ShiftDto>>;

public sealed class GetShiftsQueryHandler(IShiftService shiftService)
    : IRequestHandler<GetShiftsQuery, Result<IReadOnlyList<ShiftDto>>>
{
    public Task<Result<IReadOnlyList<ShiftDto>>> Handle(
        GetShiftsQuery request,
        CancellationToken cancellationToken)
    {
        return shiftService.GetAllAsync(cancellationToken);
    }
}

public sealed class GetShiftByIdQuery : IQuery<ShiftDto>
{
    public Guid PublicId { get; init; }
}

public sealed class GetShiftByIdQueryHandler(IShiftService shiftService)
    : IRequestHandler<GetShiftByIdQuery, Result<ShiftDto>>
{
    public Task<Result<ShiftDto>> Handle(
        GetShiftByIdQuery request,
        CancellationToken cancellationToken)
    {
        return shiftService.GetByPublicIdAsync(request.PublicId, cancellationToken);
    }
}
