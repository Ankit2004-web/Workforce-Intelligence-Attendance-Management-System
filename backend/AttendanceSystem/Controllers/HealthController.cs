using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.Controllers;

[ApiController]
public sealed class HealthController : ControllerBase
{
    [HttpGet("health")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(HealthCheckResponse), StatusCodes.Status200OK)]
    public IActionResult GetHealth()
    {
        return Ok(new HealthCheckResponse
        {
            Status = "Healthy",
            Application = "Newmark Workforce Intelligence System"
        });
    }
}

public sealed class HealthCheckResponse
{
    public string Status { get; init; } = string.Empty;

    public string Application { get; init; } = string.Empty;
}
