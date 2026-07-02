using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Services;

namespace ProgramPolicyEvidencePlatform.Controllers;

[ApiController]
[Route("api/v1/export")]
public class ExportController : ControllerBase
{
    private readonly IExportService _exportService;
    private readonly ILogger<ExportController> _logger;

    public ExportController(IExportService exportService, ILogger<ExportController> logger)
    {
        _exportService = exportService;
        _logger = logger;
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<ExportJobResponse>> Create([FromBody] CreateExportRequest request)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new ErrorResponse
                {
                    Error = "Unauthorized",
                    Message = "User identity not found",
                    Details = null
                });
            }

            var result = await _exportService.CreateAsync(request, userId);
            return Created($"/api/v1/export/download/{result.Id}", result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating export job");
            return StatusCode(500, new ErrorResponse
            {
                Error = "InternalServerError",
                Message = "An error occurred while creating the export job",
                Details = null
            });
        }
    }

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<ExportJobResponse>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        pageSize = Math.Clamp(pageSize, 1, 100);
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new ErrorResponse
                {
                    Error = "Unauthorized",
                    Message = "User identity not found",
                    Details = null
                });
            }

            var result = await _exportService.GetAllAsync(page, pageSize, userId);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving export jobs");
            return StatusCode(500, new ErrorResponse
            {
                Error = "InternalServerError",
                Message = "An error occurred while retrieving export jobs",
                Details = null
            });
        }
    }

    [Authorize]
    [HttpGet("download/{jobId}")]
    public async Task<IActionResult> Download([FromRoute] string jobId)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new ErrorResponse
                {
                    Error = "Unauthorized",
                    Message = "User identity not found",
                    Details = null
                });
            }

            var (data, contentType, fileName) = await _exportService.DownloadAsync(jobId, userId);
            return File(data, contentType, fileName);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = "Export job not found or not completed",
                Details = null
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error downloading export {JobId}", jobId);
            return StatusCode(500, new ErrorResponse
            {
                Error = "InternalServerError",
                Message = "An error occurred while downloading the export",
                Details = null
            });
        }
    }
}
