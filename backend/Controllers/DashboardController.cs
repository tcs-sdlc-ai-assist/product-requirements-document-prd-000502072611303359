using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Services;

namespace ProgramPolicyEvidencePlatform.Controllers;

[ApiController]
[Route("api/v1/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;
    private readonly ILogger<DashboardController> _logger;

    public DashboardController(IDashboardService dashboardService, ILogger<DashboardController> logger)
    {
        _dashboardService = dashboardService;
        _logger = logger;
    }

    [Authorize]
    [HttpGet("analytics")]
    public async Task<ActionResult<DashboardResponse>> GetAnalytics()
    {
        try
        {
            var result = await _dashboardService.GetAnalyticsAsync();
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving dashboard analytics");
            return StatusCode(500, new ErrorResponse
            {
                Error = "InternalServerError",
                Message = "An error occurred while retrieving dashboard analytics",
                Details = null
            });
        }
    }
}
