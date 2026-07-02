using System.ComponentModel.DataAnnotations;

namespace ProgramPolicyEvidencePlatform.Dtos;

public class CreateExportRequest
{
    [Required]
    public string Entity { get; set; } = string.Empty;

    [Required]
    public string Format { get; set; } = string.Empty;

    public Dictionary<string, string>? Filters { get; set; }
}

public record ExportJobResponse
{
    public string Id { get; init; } = string.Empty;
    public string UserId { get; init; } = string.Empty;
    public string Entity { get; init; } = string.Empty;
    public object? Filters { get; init; }
    public string Format { get; init; } = string.Empty;
    public string Status { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
    public string? DownloadUrl { get; init; }
}
