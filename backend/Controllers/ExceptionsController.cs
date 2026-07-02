using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Services;

namespace ProgramPolicyEvidencePlatform.Controllers;

[ApiController]
[Route("api/v1/exceptions")]
public class ExceptionsController : ControllerBase
{
    private readonly IExceptionService _exceptionService;
    private readonly ILogger<ExceptionsController> _logger;

    public ExceptionsController(IExceptionService exceptionService, ILogger<ExceptionsController> logger)
    {
        _exceptionService = exceptionService;
        _logger = logger;
    }

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<ExceptionResponse>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? status = null,
        [FromQuery] string? severity = null)
    {
        pageSize = Math.Clamp(pageSize, 1, 100);
        try
        {
            var result = await _exceptionService.GetAllAsync(page, pageSize, status, severity);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving exceptions");
            return StatusCode(500, new ErrorResponse
            {
                Error = "InternalServerError",
                Message = "An error occurred while retrieving exceptions",
                Details = null
            });
        }
    }

    [Authorize(Roles = "Admin,Reviewer")]
    [HttpPost("{id}/resolve")]
    public async Task<ActionResult<ExceptionResponse>> Resolve(
        [FromRoute] string id,
        [FromBody] ResolveExceptionRequest request)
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

            var result = await _exceptionService.ResolveAsync(id, request, userId);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = "Exception not found",
                Details = null
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new ErrorResponse
            {
                Error = "BadRequest",
                Message = ex.Message,
                Details = null
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error resolving exception {Id}", id);
            return StatusCode(500, new ErrorResponse
            {
                Error = "InternalServerError",
                Message = "An error occurred while resolving the exception",
                Details = null
            });
        }
    }
}
