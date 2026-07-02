using System.Security.Cryptography;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class EvidenceService : IEvidenceService
{
    private readonly IEvidenceRepository _evidenceRepository;
    private readonly IValidationResultRepository _validationResultRepository;
    private readonly IExceptionRepository _exceptionRepository;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<EvidenceService> _logger;

    public EvidenceService(
        IEvidenceRepository evidenceRepository,
        IValidationResultRepository validationResultRepository,
        IExceptionRepository exceptionRepository,
        IAuditLogService auditLogService,
        ILogger<EvidenceService> logger)
    {
        _evidenceRepository = evidenceRepository;
        _validationResultRepository = validationResultRepository;
        _exceptionRepository = exceptionRepository;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<PaginatedResponse<EvidenceResponse>> GetAllAsync(
        int page, int pageSize, string? search, string? status, string? programId, string? policyId)
    {
        var (items, total) = await _evidenceRepository.GetAllAsync(page, pageSize, search, status, programId, policyId);

        var responses = items.Select(e => MapToResponse(e)).ToList();

        return new PaginatedResponse<EvidenceResponse>
        {
            Items = responses,
            Total = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<EvidenceResponse> GetByIdAsync(string id)
    {
        var evidence = await _evidenceRepository.GetByIdAsync(id);
        if (evidence is null)
        {
            throw new KeyNotFoundException($"Evidence with id '{id}' not found");
        }

        ValidationResultResponse? validationResponse = null;
        if (!string.IsNullOrEmpty(evidence.ValidationId))
        {
            var validationResult = await _validationResultRepository.GetByEvidenceIdAsync(evidence.Id);
            if (validationResult is not null)
            {
                var validationExceptions = await _exceptionRepository.GetByEvidenceIdAsync(evidence.Id);
                validationResponse = new ValidationResultResponse
                {
                    Id = validationResult.Id,
                    EvidenceId = validationResult.EvidenceId,
                    Score = validationResult.Score,
                    Exceptions = validationExceptions.Select(MapExceptionToResponse).ToList(),
                    ValidatedBy = validationResult.ValidatedBy,
                    ValidatedAt = validationResult.ValidatedAt
                };
            }
        }

        var exceptions = await _exceptionRepository.GetByEvidenceIdAsync(evidence.Id);

        return MapToResponse(evidence, validationResponse, exceptions.Select(MapExceptionToResponse).ToList());
    }

    public async Task<EvidenceResponse> UploadAsync(IFormFile file, string programId, string policyId, string userId)
    {
        string fileHash;
        byte[] fileBytes;

        using (var memoryStream = new MemoryStream())
        {
            await file.CopyToAsync(memoryStream);
            fileBytes = memoryStream.ToArray();
        }

        using (var sha256 = SHA256.Create())
        {
            var hashBytes = sha256.ComputeHash(fileBytes);
            fileHash = Convert.ToHexString(hashBytes).ToLowerInvariant();
        }

        var existingEvidence = await _evidenceRepository.FindByFileHashAsync(fileHash);
        if (existingEvidence is not null)
        {
            throw new InvalidOperationException("A file with the same content has already been uploaded");
        }

        List<Dictionary<string, string>>? preview = null;
        try
        {
            preview = ParsePreviewRows(fileBytes);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to parse preview rows for file {FileName}", file.FileName);
        }

        var evidence = new Evidence
        {
            ProgramId = programId,
            PolicyId = policyId,
            FileName = file.FileName,
            FileHash = fileHash,
            UploadedBy = userId,
            Status = EvidenceStatus.Uploaded,
            Preview = preview,
            Version = 1
        };

        var created = await _evidenceRepository.CreateAsync(evidence);

        await _auditLogService.LogAsync(userId, "Evidence.Uploaded", "Evidence", created.Id, $"File: {file.FileName}");

        return MapToResponse(created);
    }

    private static List<Dictionary<string, string>>? ParsePreviewRows(byte[] fileBytes)
    {
        using var reader = new StreamReader(new MemoryStream(fileBytes));
        var lines = new List<string>();

        for (var i = 0; i < 6 && !reader.EndOfStream; i++)
        {
            var line = reader.ReadLine();
            if (line is not null)
            {
                lines.Add(line);
            }
        }

        if (lines.Count < 2)
        {
            return null;
        }

        var headers = lines[0].Split(',').Select(h => h.Trim()).ToArray();
        var preview = new List<Dictionary<string, string>>();

        for (var i = 1; i < lines.Count && i <= 5; i++)
        {
            var values = lines[i].Split(',');
            var row = new Dictionary<string, string>();

            for (var j = 0; j < headers.Length; j++)
            {
                row[headers[j]] = j < values.Length ? values[j].Trim() : string.Empty;
            }

            preview.Add(row);
        }

        return preview;
    }

    private static EvidenceResponse MapToResponse(
        Evidence evidence,
        ValidationResultResponse? validationResult = null,
        List<ExceptionResponse>? exceptions = null)
    {
        return new EvidenceResponse
        {
            Id = evidence.Id,
            ProgramId = evidence.ProgramId,
            PolicyId = evidence.PolicyId,
            FileName = evidence.FileName,
            FileHash = evidence.FileHash,
            UploadedBy = evidence.UploadedBy,
            UploadedAt = evidence.UploadedAt,
            Status = evidence.Status.ToString(),
            Preview = evidence.Preview,
            ValidationResult = validationResult,
            Exceptions = exceptions,
            Version = evidence.Version
        };
    }

    private static ExceptionResponse MapExceptionToResponse(ExceptionRecord record)
    {
        return new ExceptionResponse
        {
            Id = record.Id,
            EvidenceId = record.EvidenceId,
            Reason = record.Reason,
            Severity = record.Severity.ToString(),
            Status = record.Status.ToString(),
            Justification = record.Justification,
            ResolvedBy = record.ResolvedBy,
            ResolvedAt = record.ResolvedAt,
            CreatedAt = record.CreatedAt
        };
    }
}
