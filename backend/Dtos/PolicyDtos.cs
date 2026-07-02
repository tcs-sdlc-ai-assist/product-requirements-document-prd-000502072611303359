using System.ComponentModel.DataAnnotations;

namespace ProgramPolicyEvidencePlatform.Dtos;

public class CreatePolicyRequest
{
    [Required]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public DateTime? EffectiveDate { get; set; }

    public DateTime? ExpiryDate { get; set; }

    [Required]
    public string Owner { get; set; } = string.Empty;

    public List<string>? Tags { get; set; }
}

public class UpdatePolicyRequest
{
    [Required]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public DateTime? EffectiveDate { get; set; }

    public DateTime? ExpiryDate { get; set; }

    [Required]
    public string Owner { get; set; } = string.Empty;

    public List<string>? Tags { get; set; }
}

public record PolicyResponse
{
    public string Id { get; init; } = string.Empty;
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public DateTime? EffectiveDate { get; init; }
    public DateTime? ExpiryDate { get; init; }
    public string Owner { get; init; } = string.Empty;
    public List<string> Tags { get; init; } = new();
    public int Version { get; init; }
    public string Status { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}
