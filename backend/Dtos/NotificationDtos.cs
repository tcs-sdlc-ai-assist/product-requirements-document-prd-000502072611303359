using System.ComponentModel.DataAnnotations;

namespace ProgramPolicyEvidencePlatform.Dtos;

public class MarkNotificationReadRequest
{
    [Required]
    public List<string> Ids { get; set; } = new();
}

public record NotificationResponse
{
    public string Id { get; init; } = string.Empty;
    public string UserId { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Message { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
    public bool Read { get; init; }
}
