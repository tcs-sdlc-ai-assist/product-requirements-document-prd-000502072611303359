using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class ValidationService : IValidationService
{
    private static readonly string[] ExceptionReasons = new[]
    {
        "Missing required field",
        "Data format mismatch",
        "Incomplete submission",
        "Invalid date range",
        "Duplicate entry detected",
        "Exceeds allowed threshold",
        "Missing supporting documentation"
    };

    private readonly IEvidenceRepository _evidenceRepository;
    private readonly IValidationResultRepository _validationResultRepository;
    private readonly IExceptionRepository _exceptionRepository;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<ValidationService> _logger;

    public ValidationService(
        IEvidenceRepository evidenceRepository,
        IValidationResultRepository validationResultRepository,
        IExceptionRepository exceptionRepository,
        IAuditLogService auditLogService,
        ILogger<ValidationService> logger)
    {
        _evidenceRepository = evidenceRepository;
        _validationResultRepository = validationResultRepository;
        _exceptionRepository = exceptionRepository;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<ValidationResultResponse> ValidateAsync(string evidenceId, string userId)
    {
        var evidence = await _evidenceRepository.GetByIdAsync(evidenceId);
        if (evidence is null)
        {
            throw new KeyNotFoundException($"Evidence with id '{evidenceId}' not found");
        }

        if (evidence.Status != EvidenceStatus.Uploaded)
        {
            throw new InvalidOperationException($"Evidence must be in 'Uploaded' status to validate. Current status: {evidence.Status}");
        }

        var score = Random.Shared.Next(0, 101);
        var exceptionReasons = new List<string>();
        var createdExceptions = new List<ExceptionRecord>();

        if (score < 70)
        {
            var exceptionCount = Random.Shared.Next(1, 4);
            var usedReasons = new HashSet<string>();

            for (var i = 0; i < exceptionCount; i++)
            {
                string reason;
                do
                {
                    reason = ExceptionReasons[Random.Shared.Next(ExceptionReasons.Length)];
                } while (usedReasons.Contains(reason) && usedReasons.Count < ExceptionReasons.Length);

                usedReasons.Add(reason);
                exceptionReasons.Add(reason);

                var severity = score < 30
                    ? ExceptionSeverity.High
                    : score < 50
                        ? ExceptionSeverity.Medium
                        : ExceptionSeverity.Low;

                var exceptionRecord = new ExceptionRecord
                {
                    EvidenceId = evidenceId,
                    Reason = reason,
                    Severity = severity,
                    Status = ExceptionStatus.Open
                };

                var created = await _exceptionRepository.CreateAsync(exceptionRecord);
                createdExceptions.Add(created);
            }
        }

        var validationResult = new ValidationResult
        {
            EvidenceId = evidenceId,
            Score = score,
            Exceptions = exceptionReasons,
            ValidatedBy = userId
        };

        var savedResult = await _validationResultRepository.CreateAsync(validationResult);

        evidence.Status = score >= 70 ? EvidenceStatus.Validated : EvidenceStatus.Failed;
        evidence.ValidationId = savedResult.Id;
        await _evidenceRepository.UpdateAsync(evidence.Id, evidence);

        await _auditLogService.LogAsync(
            userId,
            "Evidence.Validated",
            "Evidence",
            evidenceId,
            $"Score: {score}, Status: {evidence.Status}");

        _logger.LogInformation(
            "Evidence {EvidenceId} validated with score {Score}, status {Status}",
            evidenceId, score, evidence.Status);

        return new ValidationResultResponse
        {
            Id = savedResult.Id,
            EvidenceId = savedResult.EvidenceId,
            Score = savedResult.Score,
            Exceptions = createdExceptions.Select(e => new ExceptionResponse
            {
                Id = e.Id,
                EvidenceId = e.EvidenceId,
                Reason = e.Reason,
                Severity = e.Severity.ToString(),
                Status = e.Status.ToString(),
                Justification = e.Justification,
                ResolvedBy = e.ResolvedBy,
                ResolvedAt = e.ResolvedAt,
                CreatedAt = e.CreatedAt
            }).ToList(),
            ValidatedBy = savedResult.ValidatedBy,
            ValidatedAt = savedResult.ValidatedAt
        };
    }
}
