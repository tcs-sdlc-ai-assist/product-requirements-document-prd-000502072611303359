using System.ComponentModel.DataAnnotations;

namespace ProgramPolicyEvidencePlatform.Dtos;

public class EvidenceUploadRequest
{
    [Required]
    public string ProgramId { get; set; } = string.Empty;

    [Required]
    public string PolicyId { get; set; } = string.Empty;
}

public record EvidenceResponse
{
    public string Id { get; init; } = string.Empty;
    public string ProgramId { get; init; } = string.Empty;
    public string PolicyId { get; init; } = string.Empty;
    public string FileName { get; init; } = string.Empty;
    public string FileHash { get; init; } = string.Empty;
    public string UploadedBy { get; init; } = string.Empty;
    public DateTime UploadedAt { get; init; }
    public string Status { get; init; } = string.Empty;
    public object? Preview { get; init; }
    public ValidationResultResponse? ValidationResult { get; init; }
    public List<ExceptionResponse>? Exceptions { get; init; }
    public int Version { get; init; }
}

public record ValidationResultResponse
{
    public string Id { get; init; } = string.Empty;
    public string EvidenceId { get; init; } = string.Empty;
    public int Score { get; init; }
    public List<ExceptionResponse> Exceptions { get; init; } = new();
    public string ValidatedBy { get; init; } = string.Empty;
    public DateTime ValidatedAt { get; init; }
}
