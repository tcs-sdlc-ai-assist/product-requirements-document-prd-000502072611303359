using Microsoft.Extensions.Logging;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Data;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class DashboardService : IDashboardService
{
    private readonly MongoDbContext _context;
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly ILogger<DashboardService> _logger;

    public DashboardService(
        MongoDbContext context,
        IAuditLogRepository auditLogRepository,
        ILogger<DashboardService> logger)
    {
        _context = context;
        _auditLogRepository = auditLogRepository;
        _logger = logger;
    }

    public async Task<DashboardResponse> GetAnalyticsAsync()
    {
        try
        {
            var evidenceStatusCounts = await GetEvidenceStatusCountsAsync();
            var exceptionRateCounts = await GetExceptionRateCountsAsync();
            var totalPrograms = await _context.Programs.CountDocumentsAsync(FilterDefinition<ProgramEntity>.Empty);
            var totalPolicies = await _context.Policies.CountDocumentsAsync(FilterDefinition<Policy>.Empty);
            var totalEvidence = await _context.Evidence.CountDocumentsAsync(FilterDefinition<Evidence>.Empty);
            var pendingExceptions = await _context.Exceptions.CountDocumentsAsync(
                Builders<ExceptionRecord>.Filter.Eq(e => e.Status, ExceptionStatus.Open));
            var recentActivity = await GetRecentActivityAsync();

            return new DashboardResponse
            {
                EvidenceStatusCounts = evidenceStatusCounts,
                ExceptionRateCounts = exceptionRateCounts,
                TotalPrograms = (int)totalPrograms,
                TotalPolicies = (int)totalPolicies,
                TotalEvidence = (int)totalEvidence,
                PendingExceptions = (int)pendingExceptions,
                RecentActivity = recentActivity
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve dashboard analytics");
            throw;
        }
    }

    private async Task<EvidenceStatusCountsDto> GetEvidenceStatusCountsAsync()
    {
        var uploadedCount = await _context.Evidence.CountDocumentsAsync(
            Builders<Evidence>.Filter.Eq(e => e.Status, EvidenceStatus.Uploaded));
        var validatedCount = await _context.Evidence.CountDocumentsAsync(
            Builders<Evidence>.Filter.Eq(e => e.Status, EvidenceStatus.Validated));
        var failedCount = await _context.Evidence.CountDocumentsAsync(
            Builders<Evidence>.Filter.Eq(e => e.Status, EvidenceStatus.Failed));

        return new EvidenceStatusCountsDto
        {
            Uploaded = (int)uploadedCount,
            Validated = (int)validatedCount,
            Failed = (int)failedCount
        };
    }

    private async Task<ExceptionRateCountsDto> GetExceptionRateCountsAsync()
    {
        var openFilter = Builders<ExceptionRecord>.Filter.Eq(e => e.Status, ExceptionStatus.Open);

        var lowCount = await _context.Exceptions.CountDocumentsAsync(
            openFilter & Builders<ExceptionRecord>.Filter.Eq(e => e.Severity, ExceptionSeverity.Low));
        var mediumCount = await _context.Exceptions.CountDocumentsAsync(
            openFilter & Builders<ExceptionRecord>.Filter.Eq(e => e.Severity, ExceptionSeverity.Medium));
        var highCount = await _context.Exceptions.CountDocumentsAsync(
            openFilter & Builders<ExceptionRecord>.Filter.Eq(e => e.Severity, ExceptionSeverity.High));

        return new ExceptionRateCountsDto
        {
            Low = (int)lowCount,
            Medium = (int)mediumCount,
            High = (int)highCount
        };
    }

    private async Task<List<AuditLogResponse>> GetRecentActivityAsync()
    {
        var recentLogs = await _context.AuditLogs
            .Find(FilterDefinition<AuditLog>.Empty)
            .SortByDescending(a => a.Timestamp)
            .Limit(10)
            .ToListAsync();

        return recentLogs.Select(log => new AuditLogResponse
        {
            Id = log.Id,
            UserId = log.UserId,
            Action = log.Action,
            EntityType = log.EntityType,
            EntityId = log.EntityId,
            Timestamp = log.Timestamp,
            Details = log.Details is not null
                ? TryParseJson(log.Details)
                : null
        }).ToList();
    }

    private static object? TryParseJson(string value)
    {
        try
        {
            return System.Text.Json.JsonSerializer.Deserialize<object>(value);
        }
        catch
        {
            return value;
        }
    }
}
