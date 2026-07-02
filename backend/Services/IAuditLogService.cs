namespace ProgramPolicyEvidencePlatform.Services;

public interface IAuditLogService
{
    Task LogAsync(string userId, string action, string entityType, string entityId, string? details = null);
}
