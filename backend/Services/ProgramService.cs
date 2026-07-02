using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class ProgramService : IProgramService
{
    private readonly IProgramRepository _programRepository;
    private readonly IVersionHistoryRepository _versionHistoryRepository;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<ProgramService> _logger;

    public ProgramService(
        IProgramRepository programRepository,
        IVersionHistoryRepository versionHistoryRepository,
        IAuditLogService auditLogService,
        ILogger<ProgramService> logger)
    {
        _programRepository = programRepository;
        _versionHistoryRepository = versionHistoryRepository;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<PaginatedResponse<ProgramResponse>> GetAllAsync(int page, int pageSize, string? search)
    {
        var (items, total) = await _programRepository.GetAllAsync(page, pageSize, search);

        return new PaginatedResponse<ProgramResponse>
        {
            Items = items.Select(MapToResponse).ToList(),
            Total = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<ProgramResponse> GetByIdAsync(string id)
    {
        var entity = await _programRepository.GetByIdAsync(id);

        if (entity is null)
        {
            throw new KeyNotFoundException($"Program with id '{id}' was not found.");
        }

        return MapToResponse(entity);
    }

    public async Task<ProgramResponse> CreateAsync(CreateProgramRequest request, string userId)
    {
        var existing = await _programRepository.FindByNameAndOwnerAsync(request.Name, request.Owner);

        if (existing is not null)
        {
            throw new InvalidOperationException(
                $"A program with name '{request.Name}' already exists for owner '{request.Owner}'.");
        }

        var entity = new ProgramEntity
        {
            Name = request.Name,
            Description = request.Description,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Owner = request.Owner,
            Tags = request.Tags ?? new List<string>(),
            Version = 1,
            Status = "Active",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        var created = await _programRepository.CreateAsync(entity);

        var versionHistory = new VersionHistory
        {
            EntityType = "Program",
            EntityId = created.Id,
            Version = created.Version,
            Changes = "Initial creation",
            ChangedBy = userId,
            ChangedAt = DateTime.UtcNow
        };

        await _versionHistoryRepository.CreateAsync(versionHistory);

        await _auditLogService.LogAsync(
            userId,
            "Program.Created",
            "Program",
            created.Id,
            $"Program '{created.Name}' created.");

        _logger.LogInformation("Program {ProgramId} created by user {UserId}", created.Id, userId);

        return MapToResponse(created);
    }

    public async Task<ProgramResponse> UpdateAsync(string id, UpdateProgramRequest request, string userId)
    {
        var existing = await _programRepository.GetByIdAsync(id);

        if (existing is null)
        {
            throw new KeyNotFoundException($"Program with id '{id}' was not found.");
        }

        var duplicate = await _programRepository.FindByNameAndOwnerAsync(request.Name, request.Owner);

        if (duplicate is not null && duplicate.Id != id)
        {
            throw new InvalidOperationException(
                $"A program with name '{request.Name}' already exists for owner '{request.Owner}'.");
        }

        existing.Name = request.Name;
        existing.Description = request.Description;
        existing.StartDate = request.StartDate;
        existing.EndDate = request.EndDate;
        existing.Owner = request.Owner;
        existing.Tags = request.Tags ?? new List<string>();
        existing.Version += 1;
        existing.UpdatedAt = DateTime.UtcNow;

        var updated = await _programRepository.UpdateAsync(id, existing);

        if (updated is null)
        {
            throw new KeyNotFoundException($"Program with id '{id}' could not be updated.");
        }

        var changes = new List<string>();

        if (existing.Name != request.Name) changes.Add("Name");
        if (existing.Description != request.Description) changes.Add("Description");
        if (existing.Owner != request.Owner) changes.Add("Owner");

        var changesDescription = changes.Count > 0
            ? $"Updated fields: {string.Join(", ", changes)}"
            : "Program updated";

        var versionHistory = new VersionHistory
        {
            EntityType = "Program",
            EntityId = id,
            Version = updated.Version,
            Changes = changesDescription,
            ChangedBy = userId,
            ChangedAt = DateTime.UtcNow
        };

        await _versionHistoryRepository.CreateAsync(versionHistory);

        await _auditLogService.LogAsync(
            userId,
            "Program.Updated",
            "Program",
            id,
            $"Program '{updated.Name}' updated to version {updated.Version}.");

        _logger.LogInformation("Program {ProgramId} updated to version {Version} by user {UserId}",
            id, updated.Version, userId);

        return MapToResponse(updated);
    }

    public async Task<List<VersionHistoryResponse>> GetVersionsAsync(string id)
    {
        var versions = await _versionHistoryRepository.GetByEntityIdAsync(id, "Program");

        return versions.Select(v => new VersionHistoryResponse
        {
            Id = v.Id,
            EntityType = v.EntityType,
            EntityId = v.EntityId,
            Version = v.Version,
            Changes = v.Changes,
            ChangedBy = v.ChangedBy,
            ChangedAt = v.ChangedAt
        }).ToList();
    }

    private static ProgramResponse MapToResponse(ProgramEntity entity)
    {
        return new ProgramResponse
        {
            Id = entity.Id,
            Name = entity.Name,
            Description = entity.Description,
            StartDate = entity.StartDate,
            EndDate = entity.EndDate,
            Owner = entity.Owner,
            Tags = entity.Tags,
            Version = entity.Version,
            Status = entity.Status,
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt
        };
    }
}
