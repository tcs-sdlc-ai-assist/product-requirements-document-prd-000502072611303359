using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Services;

namespace ProgramPolicyEvidencePlatform.Controllers;

[ApiController]
[Route("api/v1/policies")]
public class PoliciesController : ControllerBase
{
    private readonly IPolicyService _policyService;

    public PoliciesController(IPolicyService policyService)
    {
        _policyService = policyService;
    }

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<PolicyResponse>>> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null)
    {
        pageSize = Math.Clamp(pageSize, 1, 100);
        var result = await _policyService.GetAllAsync(page, pageSize, search);
        return Ok(result);
    }

    [Authorize(Roles = "Admin,Manager")]
    [HttpPost]
    public async Task<ActionResult<PolicyResponse>> Create([FromBody] CreatePolicyRequest request)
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
            var result = await _policyService.CreateAsync(request, userId);
            return Created($"/api/v1/policies/{result.Id}", result);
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
    public async Task<ActionResult<PolicyResponse>> GetById(string id)
    {
        try
        {
            var result = await _policyService.GetByIdAsync(id);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = "Policy not found",
                Details = null
            });
        }
    }

    [Authorize(Roles = "Admin,Manager")]
    [HttpPut("{id}")]
    public async Task<ActionResult<PolicyResponse>> Update(string id, [FromBody] UpdatePolicyRequest request)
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
            var result = await _policyService.UpdateAsync(id, request, userId);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new ErrorResponse
            {
                Error = "NotFound",
                Message = "Policy not found",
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

    [Authorize]
    [HttpGet("{id}/versions")]
    public async Task<ActionResult<List<VersionHistoryResponse>>> GetVersions(string id)
    {
        var result = await _policyService.GetVersionsAsync(id);
        return Ok(result);
    }
}
