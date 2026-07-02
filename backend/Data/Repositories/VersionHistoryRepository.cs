using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IVersionHistoryRepository
{
    Task<VersionHistory> CreateAsync(VersionHistory entity);
    Task<List<VersionHistory>> GetByEntityIdAsync(string entityId, string entityType);
}

public class VersionHistoryRepository : IVersionHistoryRepository
{
    private readonly IMongoCollection<VersionHistory> _collection;

    public VersionHistoryRepository(MongoDbContext context)
    {
        _collection = context.VersionHistories;
    }

    public async Task<VersionHistory> CreateAsync(VersionHistory entity)
    {
        entity.ChangedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<List<VersionHistory>> GetByEntityIdAsync(string entityId, string entityType)
    {
        var filter = Builders<VersionHistory>.Filter.And(
            Builders<VersionHistory>.Filter.Eq(v => v.EntityId, entityId),
            Builders<VersionHistory>.Filter.Eq(v => v.EntityType, entityType));

        return await _collection
            .Find(filter)
            .SortByDescending(v => v.ChangedAt)
            .ToListAsync();
    }
}
