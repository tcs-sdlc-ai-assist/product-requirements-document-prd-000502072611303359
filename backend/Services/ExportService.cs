using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Data;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class ExportService : IExportService
{
    private readonly IExportJobRepository _exportJobRepository;
    private readonly MongoDbContext _context;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<ExportService> _logger;

    public ExportService(
        IExportJobRepository exportJobRepository,
        MongoDbContext context,
        IAuditLogService auditLogService,
        ILogger<ExportService> logger)
    {
        _exportJobRepository = exportJobRepository;
        _context = context;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<ExportJobResponse> CreateAsync(CreateExportRequest request, string userId)
    {
        var entity = request.Entity.ToLowerInvariant();
        var format = request.Format.ToLowerInvariant();

        if (!IsValidEntity(entity))
        {
            throw new ArgumentException($"Invalid entity: {request.Entity}. Must be one of: programs, policies, evidence, exceptions.");
        }

        if (format != "csv" && format != "json")
        {
            throw new ArgumentException($"Invalid format: {request.Format}. Must be csv or json.");
        }

        var exportJob = new ExportJob
        {
            UserId = userId,
            Entity = entity,
            Format = format,
            Filters = request.Filters is not null
                ? JsonSerializer.Serialize(request.Filters)
                : null,
            Status = ExportJobStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _exportJobRepository.CreateAsync(exportJob);

        try
        {
            created.Status = ExportJobStatus.Completed;
            created.DownloadUrl = $"/api/v1/export/download/{created.Id}";
            await _exportJobRepository.UpdateAsync(created.Id, created);

            await _auditLogService.LogAsync(
                userId,
                "Export.Created",
                "ExportJob",
                created.Id,
                JsonSerializer.Serialize(new { entity, format }));

            _logger.LogInformation(
                "Export job {JobId} created and completed for entity {Entity} by user {UserId}",
                created.Id, entity, userId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to process export job {JobId}", created.Id);
            created.Status = ExportJobStatus.Failed;
            await _exportJobRepository.UpdateAsync(created.Id, created);
            throw;
        }

        return MapToResponse(created);
    }

    public async Task<PaginatedResponse<ExportJobResponse>> GetAllAsync(int page, int pageSize, string userId)
    {
        var (items, total) = await _exportJobRepository.GetAllAsync(page, pageSize, userId);

        return new PaginatedResponse<ExportJobResponse>
        {
            Items = items.Select(MapToResponse).ToList(),
            Total = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(string jobId, string userId)
    {
        var job = await _exportJobRepository.GetByIdAsync(jobId);

        if (job is null)
        {
            throw new KeyNotFoundException($"Export job {jobId} not found.");
        }

        if (job.UserId != userId)
        {
            throw new UnauthorizedAccessException("You do not have permission to download this export.");
        }

        if (job.Status != ExportJobStatus.Completed)
        {
            throw new InvalidOperationException($"Export job {jobId} is not completed. Current status: {job.Status}.");
        }

        var entity = job.Entity.ToLowerInvariant();
        var format = job.Format.ToLowerInvariant();

        byte[] data;
        string contentType;
        string fileName;

        if (format == "csv")
        {
            var csvContent = await GenerateCsvAsync(entity);
            data = Encoding.UTF8.GetBytes(csvContent);
            contentType = "text/csv";
            fileName = $"{entity}_export_{DateTime.UtcNow:yyyyMMddHHmmss}.csv";
        }
        else
        {
            var jsonContent = await GenerateJsonAsync(entity);
            data = Encoding.UTF8.GetBytes(jsonContent);
            contentType = "application/json";
            fileName = $"{entity}_export_{DateTime.UtcNow:yyyyMMddHHmmss}.json";
        }

        return (data, contentType, fileName);
    }

    private async Task<string> GenerateCsvAsync(string entity)
    {
        var sb = new StringBuilder();

        switch (entity)
        {
            case "programs":
            {
                var items = await _context.Programs
                    .Find(FilterDefinition<ProgramEntity>.Empty)
                    .ToListAsync();

                sb.AppendLine("Id,Name,Description,StartDate,EndDate,Owner,Tags,Version,Status,CreatedAt,UpdatedAt");
                foreach (var item in items)
                {
                    sb.AppendLine(string.Join(",",
                        EscapeCsv(item.Id),
                        EscapeCsv(item.Name),
                        EscapeCsv(item.Description),
                        EscapeCsv(item.StartDate?.ToString("o") ?? ""),
                        EscapeCsv(item.EndDate?.ToString("o") ?? ""),
                        EscapeCsv(item.Owner),
                        EscapeCsv(string.Join(";", item.Tags)),
                        item.Version,
                        EscapeCsv(item.Status),
                        EscapeCsv(item.CreatedAt.ToString("o")),
                        EscapeCsv(item.UpdatedAt.ToString("o"))));
                }
                break;
            }
            case "policies":
            {
                var items = await _context.Policies
                    .Find(FilterDefinition<Policy>.Empty)
                    .ToListAsync();

                sb.AppendLine("Id,Name,Description,EffectiveDate,ExpiryDate,Owner,Tags,Version,Status,CreatedAt,UpdatedAt");
                foreach (var item in items)
                {
                    sb.AppendLine(string.Join(",",
                        EscapeCsv(item.Id),
                        EscapeCsv(item.Name),
                        EscapeCsv(item.Description),
                        EscapeCsv(item.EffectiveDate?.ToString("o") ?? ""),
                        EscapeCsv(item.ExpiryDate?.ToString("o") ?? ""),
                        EscapeCsv(item.Owner),
                        EscapeCsv(string.Join(";", item.Tags)),
                        item.Version,
                        EscapeCsv(item.Status),
                        EscapeCsv(item.CreatedAt.ToString("o")),
                        EscapeCsv(item.UpdatedAt.ToString("o"))));
                }
                break;
            }
            case "evidence":
            {
                var items = await _context.Evidence
                    .Find(FilterDefinition<Evidence>.Empty)
                    .ToListAsync();

                sb.AppendLine("Id,ProgramId,PolicyId,FileName,FileHash,UploadedBy,UploadedAt,Status,Version");
                foreach (var item in items)
                {
                    sb.AppendLine(string.Join(",",
                        EscapeCsv(item.Id),
                        EscapeCsv(item.ProgramId),
                        EscapeCsv(item.PolicyId),
                        EscapeCsv(item.FileName),
                        EscapeCsv(item.FileHash),
                        EscapeCsv(item.UploadedBy),
                        EscapeCsv(item.UploadedAt.ToString("o")),
                        EscapeCsv(item.Status.ToString()),
                        item.Version));
                }
                break;
            }
            case "exceptions":
            {
                var items = await _context.Exceptions
                    .Find(FilterDefinition<ExceptionRecord>.Empty)
                    .ToListAsync();

                sb.AppendLine("Id,EvidenceId,Reason,Severity,Status,Justification,ResolvedBy,ResolvedAt,CreatedAt");
                foreach (var item in items)
                {
                    sb.AppendLine(string.Join(",",
                        EscapeCsv(item.Id),
                        EscapeCsv(item.EvidenceId),
                        EscapeCsv(item.Reason),
                        EscapeCsv(item.Severity.ToString()),
                        EscapeCsv(item.Status.ToString()),
                        EscapeCsv(item.Justification ?? ""),
                        EscapeCsv(item.ResolvedBy ?? ""),
                        EscapeCsv(item.ResolvedAt?.ToString("o") ?? ""),
                        EscapeCsv(item.CreatedAt.ToString("o"))));
                }
                break;
            }
            default:
                throw new ArgumentException($"Unsupported entity for export: {entity}");
        }

        return sb.ToString();
    }

    private async Task<string> GenerateJsonAsync(string entity)
    {
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true
        };

        switch (entity)
        {
            case "programs":
            {
                var items = await _context.Programs
                    .Find(FilterDefinition<ProgramEntity>.Empty)
                    .ToListAsync();

                var mapped = items.Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.StartDate,
                    p.EndDate,
                    p.Owner,
                    p.Tags,
                    p.Version,
                    p.Status,
                    p.CreatedAt,
                    p.UpdatedAt
                });
                return JsonSerializer.Serialize(mapped, options);
            }
            case "policies":
            {
                var items = await _context.Policies
                    .Find(FilterDefinition<Policy>.Empty)
                    .ToListAsync();

                var mapped = items.Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.EffectiveDate,
                    p.ExpiryDate,
                    p.Owner,
                    p.Tags,
                    p.Version,
                    p.Status,
                    p.CreatedAt,
                    p.UpdatedAt
                });
                return JsonSerializer.Serialize(mapped, options);
            }
            case "evidence":
            {
                var items = await _context.Evidence
                    .Find(FilterDefinition<Evidence>.Empty)
                    .ToListAsync();

                var mapped = items.Select(e => new
                {
                    e.Id,
                    e.ProgramId,
                    e.PolicyId,
                    e.FileName,
                    e.FileHash,
                    e.UploadedBy,
                    e.UploadedAt,
                    Status = e.Status.ToString(),
                    e.Version
                });
                return JsonSerializer.Serialize(mapped, options);
            }
            case "exceptions":
            {
                var items = await _context.Exceptions
                    .Find(FilterDefinition<ExceptionRecord>.Empty)
                    .ToListAsync();

                var mapped = items.Select(e => new
                {
                    e.Id,
                    e.EvidenceId,
                    e.Reason,
                    Severity = e.Severity.ToString(),
                    Status = e.Status.ToString(),
                    e.Justification,
                    e.ResolvedBy,
                    e.ResolvedAt,
                    e.CreatedAt
                });
                return JsonSerializer.Serialize(mapped, options);
            }
            default:
                throw new ArgumentException($"Unsupported entity for export: {entity}");
        }
    }

    private static string EscapeCsv(string value)
    {
        if (string.IsNullOrEmpty(value))
            return "\"\"";

        if (value.Contains(',') || value.Contains('"') || value.Contains('\n') || value.Contains('\r'))
        {
            return $"\"{value.Replace("\"", "\"\"")}\"";
        }

        return value;
    }

    private static bool IsValidEntity(string entity)
    {
        return entity is "programs" or "policies" or "evidence" or "exceptions";
    }

    private static ExportJobResponse MapToResponse(ExportJob job)
    {
        return new ExportJobResponse
        {
            Id = job.Id,
            UserId = job.UserId,
            Entity = job.Entity,
            Filters = job.Filters is not null
                ? TryDeserializeFilters(job.Filters)
                : null,
            Format = job.Format,
            Status = job.Status.ToString(),
            CreatedAt = job.CreatedAt,
            DownloadUrl = job.DownloadUrl
        };
    }

    private static object? TryDeserializeFilters(string filtersJson)
    {
        try
        {
            return JsonSerializer.Deserialize<object>(filtersJson);
        }
        catch
        {
            return filtersJson;
        }
    }
}
