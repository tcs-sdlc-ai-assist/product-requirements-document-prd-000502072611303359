using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class ExceptionService : IExceptionService
{
    private readonly IExceptionRepository _exceptionRepository;
    private readonly INotificationService _notificationService;
    private readonly IAuditLogService _auditLogService;
    private readonly IEvidenceRepository _evidenceRepository;
    private readonly ILogger<ExceptionService> _logger;

    public ExceptionService(
        IExceptionRepository exceptionRepository,
        INotificationService notificationService,
        IAuditLogService auditLogService,
        IEvidenceRepository evidenceRepository,
        ILogger<ExceptionService> logger)
    {
        _exceptionRepository = exceptionRepository;
        _notificationService = notificationService;
        _auditLogService = auditLogService;
        _evidenceRepository = evidenceRepository;
        _logger = logger;
    }

    public async Task<PaginatedResponse<ExceptionResponse>> GetAllAsync(int page, int pageSize, string? status, string? severity)
    {
        var (items, total) = await _exceptionRepository.GetAllAsync(page, pageSize, status, severity);

        var responses = items.Select(MapToResponse).ToList();

        return new PaginatedResponse<ExceptionResponse>
        {
            Items = responses,
            Total = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<ExceptionResponse> ResolveAsync(string id, ResolveExceptionRequest request, string userId)
    {
        var exception = await _exceptionRepository.GetByIdAsync(id);

        if (exception is null)
        {
            throw new KeyNotFoundException($"Exception with id '{id}' was not found.");
        }

        if (exception.Status != ExceptionStatus.Open)
        {
            throw new InvalidOperationException($"Exception '{id}' has already been resolved with status '{exception.Status}'.");
        }

        if (!Enum.TryParse<ExceptionStatus>(request.Action, true, out var newStatus) ||
            newStatus == ExceptionStatus.Open)
        {
            throw new ArgumentException($"Invalid action '{request.Action}'. Must be one of: Approved, Overridden, Rejected.");
        }

        exception.Status = newStatus;
        exception.Justification = request.Justification;
        exception.ResolvedBy = userId;
        exception.ResolvedAt = DateTime.UtcNow;

        var updated = await _exceptionRepository.UpdateAsync(id, exception);

        if (updated is null)
        {
            throw new KeyNotFoundException($"Exception with id '{id}' could not be updated.");
        }

        await _auditLogService.LogAsync(
            userId,
            "Exception.Resolved",
            "Exception",
            id,
            $"Action: {newStatus}, Justification: {request.Justification}");

        try
        {
            var evidence = await _evidenceRepository.GetByIdAsync(exception.EvidenceId);

            if (evidence is not null && !string.IsNullOrWhiteSpace(evidence.UploadedBy))
            {
                await _notificationService.CreateAsync(
                    evidence.UploadedBy,
                    "Exception Resolved",
                    $"An exception for evidence '{evidence.FileName}' has been {newStatus.ToString().ToLowerInvariant()}.");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send notification for resolved exception {ExceptionId}", id);
        }

        _logger.LogInformation(
            "Exception {ExceptionId} resolved by user {UserId} with action {Action}",
            id, userId, newStatus);

        return MapToResponse(updated);
    }

    private static ExceptionResponse MapToResponse(ExceptionRecord exception)
    {
        return new ExceptionResponse
        {
            Id = exception.Id,
            EvidenceId = exception.EvidenceId,
            Reason = exception.Reason,
            Severity = exception.Severity.ToString(),
            Status = exception.Status.ToString(),
            Justification = exception.Justification,
            ResolvedBy = exception.ResolvedBy,
            ResolvedAt = exception.ResolvedAt,
            CreatedAt = exception.CreatedAt
        };
    }
}
