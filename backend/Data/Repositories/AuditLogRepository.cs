using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IAuditLogRepository
{
    Task<AuditLog> CreateAsync(AuditLog entity);
    Task<(List<AuditLog> Items, long Total)> GetAllAsync(int page, int pageSize, string? userId, string? action, DateTime? startDate, DateTime? endDate);
}

public class AuditLogRepository : IAuditLogRepository
{
    private readonly IMongoCollection<AuditLog> _collection;

    public AuditLogRepository(MongoDbContext context)
    {
        _collection = context.AuditLogs;
    }

    public async Task<AuditLog> CreateAsync(AuditLog entity)
    {
        entity.Timestamp = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<(List<AuditLog> Items, long Total)> GetAllAsync(int page, int pageSize, string? userId, string? action, DateTime? startDate, DateTime? endDate)
    {
        var filters = new List<FilterDefinition<AuditLog>>();

        if (!string.IsNullOrWhiteSpace(userId))
        {
            filters.Add(Builders<AuditLog>.Filter.Eq(a => a.UserId, userId));
        }

        if (!string.IsNullOrWhiteSpace(action))
        {
            filters.Add(Builders<AuditLog>.Filter.Eq(a => a.Action, action));
        }

        if (startDate.HasValue)
        {
            filters.Add(Builders<AuditLog>.Filter.Gte(a => a.Timestamp, startDate.Value));
        }

        if (endDate.HasValue)
        {
            filters.Add(Builders<AuditLog>.Filter.Lte(a => a.Timestamp, endDate.Value));
        }

        var filter = filters.Count > 0
            ? Builders<AuditLog>.Filter.And(filters)
            : Builders<AuditLog>.Filter.Empty;

        var total = await _collection.CountDocumentsAsync(filter);

        var items = await _collection
            .Find(filter)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .SortByDescending(a => a.Timestamp)
            .ToListAsync();

        return (items, total);
    }
}
