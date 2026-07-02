using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class PolicyService : IPolicyService
{
    private readonly IPolicyRepository _policyRepository;
    private readonly IVersionHistoryRepository _versionHistoryRepository;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<PolicyService> _logger;

    public PolicyService(
        IPolicyRepository policyRepository,
        IVersionHistoryRepository versionHistoryRepository,
        IAuditLogService auditLogService,
        ILogger<PolicyService> logger)
    {
        _policyRepository = policyRepository;
        _versionHistoryRepository = versionHistoryRepository;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<PaginatedResponse<PolicyResponse>> GetAllAsync(int page, int pageSize, string? search)
    {
        var (items, total) = await _policyRepository.GetAllAsync(page, pageSize, search);

        return new PaginatedResponse<PolicyResponse>
        {
            Items = items.Select(MapToResponse).ToList(),
            Total = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<PolicyResponse> GetByIdAsync(string id)
    {
        var entity = await _policyRepository.GetByIdAsync(id);

        if (entity is null)
        {
            throw new KeyNotFoundException($"Policy with id '{id}' was not found.");
        }

        return MapToResponse(entity);
    }

    public async Task<PolicyResponse> CreateAsync(CreatePolicyRequest request, string userId)
    {
        var existing = await _policyRepository.FindByNameAndOwnerAsync(request.Name, request.Owner);

        if (existing is not null)
        {
            throw new InvalidOperationException(
                $"A policy with name '{request.Name}' already exists for owner '{request.Owner}'.");
        }

        var entity = new Policy
        {
            Name = request.Name,
            Description = request.Description,
            EffectiveDate = request.EffectiveDate,
            ExpiryDate = request.ExpiryDate,
            Owner = request.Owner,
            Tags = request.Tags ?? new List<string>(),
            Version = 1,
            Status = "Active",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        var created = await _policyRepository.CreateAsync(entity);

        var versionHistory = new VersionHistory
        {
            EntityType = "Policy",
            EntityId = created.Id,
            Version = created.Version,
            Changes = "Initial creation",
            ChangedBy = userId,
            ChangedAt = DateTime.UtcNow
        };

        await _versionHistoryRepository.CreateAsync(versionHistory);

        await _auditLogService.LogAsync(
            userId,
            "Policy.Created",
            "Policy",
            created.Id,
            $"Policy '{created.Name}' created.");

        _logger.LogInformation("Policy {PolicyId} created by user {UserId}", created.Id, userId);

        return MapToResponse(created);
    }

    public async Task<PolicyResponse> UpdateAsync(string id, UpdatePolicyRequest request, string userId)
    {
        var existing = await _policyRepository.GetByIdAsync(id);

        if (existing is null)
        {
            throw new KeyNotFoundException($"Policy with id '{id}' was not found.");
        }

        var duplicate = await _policyRepository.FindByNameAndOwnerAsync(request.Name, request.Owner);

        if (duplicate is not null && duplicate.Id != id)
        {
            throw new InvalidOperationException(
                $"A policy with name '{request.Name}' already exists for owner '{request.Owner}'.");
        }

        existing.Name = request.Name;
        existing.Description = request.Description;
        existing.EffectiveDate = request.EffectiveDate;
        existing.ExpiryDate = request.ExpiryDate;
        existing.Owner = request.Owner;
        existing.Tags = request.Tags ?? new List<string>();
        existing.Version += 1;
        existing.UpdatedAt = DateTime.UtcNow;

        var updated = await _policyRepository.UpdateAsync(id, existing);

        if (updated is null)
        {
            throw new KeyNotFoundException($"Policy with id '{id}' could not be updated.");
        }

        var changes = new List<string>();

        if (existing.Name != request.Name) changes.Add("Name");
        if (existing.Description != request.Description) changes.Add("Description");
        if (existing.Owner != request.Owner) changes.Add("Owner");

        var changesDescription = changes.Count > 0
            ? $"Updated fields: {string.Join(", ", changes)}"
            : "Policy updated";

        var versionHistory = new VersionHistory
        {
            EntityType = "Policy",
            EntityId = id,
            Version = updated.Version,
            Changes = changesDescription,
            ChangedBy = userId,
            ChangedAt = DateTime.UtcNow
        };

        await _versionHistoryRepository.CreateAsync(versionHistory);

        await _auditLogService.LogAsync(
            userId,
            "Policy.Updated",
            "Policy",
            id,
            $"Policy '{updated.Name}' updated to version {updated.Version}.");

        _logger.LogInformation("Policy {PolicyId} updated to version {Version} by user {UserId}",
            id, updated.Version, userId);

        return MapToResponse(updated);
    }

    public async Task<List<VersionHistoryResponse>> GetVersionsAsync(string id)
    {
        var versions = await _versionHistoryRepository.GetByEntityIdAsync(id, "Policy");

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

    private static PolicyResponse MapToResponse(Policy entity)
    {
        return new PolicyResponse
        {
            Id = entity.Id,
            Name = entity.Name,
            Description = entity.Description,
            EffectiveDate = entity.EffectiveDate,
            ExpiryDate = entity.ExpiryDate,
            Owner = entity.Owner,
            Tags = entity.Tags,
            Version = entity.Version,
            Status = entity.Status,
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt
        };
    }
}
