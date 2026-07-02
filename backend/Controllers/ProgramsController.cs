using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Services;

namespace ProgramPolicyEvidencePlatform.Controllers;

[ApiController]
[Route("api/v1/programs")]
[Authorize]
public class ProgramsController : ControllerBase
{
    private readonly IProgramService _programService;

    public ProgramsController(IProgramService programService)
    {
        _programService = programService;
    }

    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<ProgramResponse>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null)
    {
        pageSize = Math.Clamp(pageSize, 1, 100);
        var result = await _programService.GetAllAsync(page, pageSize, search);
        return Ok(result);
    }

    [Authorize(Roles = "Admin,Manager")]
    [HttpPost]
    public async Task<ActionResult<ProgramResponse>> Create([FromBody] CreateProgramRequest request)
    {
        var userId = GetUserId();

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse
            {
                Error = "Unauthorized",
                Message = "Unable to determine user identity",
                Details = null
            });
        }

        try
        {
            var result = await _programService.CreateAsync(request, userId);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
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

    [HttpGet("{id}")]
    public async Task<ActionResult<ProgramResponse>> GetById(string id)
    {
        try
        {
            var result = await _programService.GetByIdAsync(id);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = ex.Message,
                Details = null
            });
        }
    }

    [Authorize(Roles = "Admin,Manager")]
    [HttpPut("{id}")]
    public async Task<ActionResult<ProgramResponse>> Update(string id, [FromBody] UpdateProgramRequest request)
    {
        var userId = GetUserId();

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse
            {
                Error = "Unauthorized",
                Message = "Unable to determine user identity",
                Details = null
            });
        }

        try
        {
            var result = await _programService.UpdateAsync(id, request, userId);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = ex.Message,
                Details = null
            });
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

    [HttpGet("{id}/versions")]
    public async Task<ActionResult<List<VersionHistoryResponse>>> GetVersions(string id)
    {
        var result = await _programService.GetVersionsAsync(id);
        return Ok(result);
    }

    private string? GetUserId()
    {
        return User.FindFirst(ClaimTypes.NameIdentifier)?.Value
               ?? User.FindFirst("sub")?.Value;
    }
}
