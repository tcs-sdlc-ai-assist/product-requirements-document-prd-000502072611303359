using System.ComponentModel.DataAnnotations;

namespace ProgramPolicyEvidencePlatform.Dtos;

public class ResolveExceptionRequest
{
    [Required]
    public string Action { get; set; } = string.Empty;

    [Required]
    public string Justification { get; set; } = string.Empty;
}

public record ExceptionResponse
{
    public string Id { get; init; } = string.Empty;
    public string EvidenceId { get; init; } = string.Empty;
    public string Reason { get; init; } = string.Empty;
    public string Severity { get; init; } = string.Empty;
    public string Status { get; init; } = string.Empty;
    public string? Justification { get; init; }
    public string? ResolvedBy { get; init; }
    public DateTime? ResolvedAt { get; init; }
    public DateTime CreatedAt { get; init; }
}
