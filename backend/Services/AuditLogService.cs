using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class AuditLogService : IAuditLogService
{
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly ILogger<AuditLogService> _logger;

    public AuditLogService(IAuditLogRepository auditLogRepository, ILogger<AuditLogService> logger)
    {
        _auditLogRepository = auditLogRepository;
        _logger = logger;
    }

    public async Task LogAsync(string userId, string action, string entityType, string entityId, string? details = null)
    {
        try
        {
            var auditLog = new AuditLog
            {
                UserId = userId,
                Action = action,
                EntityType = entityType,
                EntityId = entityId,
                Timestamp = DateTime.UtcNow,
                Details = details
            };

            await _auditLogRepository.CreateAsync(auditLog);

            _logger.LogInformation(
                "Audit log created: User {UserId} performed {Action} on {EntityType} {EntityId}",
                userId, action, entityType, entityId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex,
                "Failed to create audit log: User {UserId}, Action {Action}, EntityType {EntityType}, EntityId {EntityId}",
                userId, action, entityType, entityId);
        }
    }
}
