using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Services;

namespace ProgramPolicyEvidencePlatform.Controllers;

[ApiController]
[Route("api/v1/evidence")]
public class EvidenceController : ControllerBase
{
    private readonly IEvidenceService _evidenceService;
    private readonly IValidationService _validationService;

    public EvidenceController(IEvidenceService evidenceService, IValidationService validationService)
    {
        _evidenceService = evidenceService;
        _validationService = validationService;
    }

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<EvidenceResponse>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? status = null,
        [FromQuery] string? programId = null,
        [FromQuery] string? policyId = null)
    {
        pageSize = Math.Clamp(pageSize, 1, 100);
        var result = await _evidenceService.GetAllAsync(page, pageSize, search, status, programId, policyId);
        return Ok(result);
    }

    [Authorize(Roles = "Admin,Manager,Reviewer")]
    [HttpPost("upload")]
    public async Task<ActionResult<EvidenceResponse>> Upload(
        IFormFile file,
        [FromForm] string programId,
        [FromForm] string policyId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse
            {
                Error = "Unauthorized",
                Message = "User identity could not be determined.",
                Details = null
            });
        }

        if (file == null || file.Length == 0)
        {
            return BadRequest(new ErrorResponse
            {
                Error = "BadRequest",
                Message = "A valid file is required.",
                Details = null
            });
        }

        try
        {
            var result = await _evidenceService.UploadAsync(file, programId, policyId, userId);
            return Created($"/api/v1/evidence/{result.Id}", result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new ErrorResponse
            {
                Error = "Conflict",
                Message = ex.Message,
                Details = null
            });
        }
    }

    [Authorize]
    [HttpGet("{id}")]
    public async Task<ActionResult<EvidenceResponse>> GetById(string id)
    {
        try
        {
            var result = await _evidenceService.GetByIdAsync(id);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = "Evidence not found",
                Details = null
            });
        }
    }

    [Authorize(Roles = "Admin,Manager")]
    [HttpPost("{id}/validate")]
    public async Task<ActionResult<ValidationResultResponse>> Validate(string id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse
            {
                Error = "Unauthorized",
                Message = "User identity could not be determined.",
                Details = null
            });
        }

        try
        {
            var result = await _validationService.ValidateAsync(id, userId);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = "Evidence not found",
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
    }
}
