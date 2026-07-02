using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface INotificationRepository
{
    Task<Notification> CreateAsync(Notification entity);
    Task<(List<Notification> Items, long Total)> GetAllAsync(int page, int pageSize, string userId, bool? read);
    Task<long> MarkAsReadAsync(List<string> ids);
    Task<long> GetUnreadCountAsync(string userId);
}

public class NotificationRepository : INotificationRepository
{
    private readonly IMongoCollection<Notification> _collection;

    public NotificationRepository(MongoDbContext context)
    {
        _collection = context.Notifications;
    }

    public async Task<Notification> CreateAsync(Notification entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<(List<Notification> Items, long Total)> GetAllAsync(int page, int pageSize, string userId, bool? read)
    {
        var filters = new List<FilterDefinition<Notification>>
        {
            Builders<Notification>.Filter.Eq(n => n.UserId, userId)
        };

        if (read.HasValue)
        {
            filters.Add(Builders<Notification>.Filter.Eq(n => n.Read, read.Value));
        }

        var filter = Builders<Notification>.Filter.And(filters);

        var total = await _collection.CountDocumentsAsync(filter);

        var items = await _collection
            .Find(filter)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .SortByDescending(n => n.CreatedAt)
            .ToListAsync();

        return (items, total);
    }

    public async Task<long> MarkAsReadAsync(List<string> ids)
    {
        var objectIds = ids.Where(id => ObjectId.TryParse(id, out _)).ToList();

        if (objectIds.Count == 0)
            return 0;

        var filter = Builders<Notification>.Filter.In(n => n.Id, objectIds);
        var update = Builders<Notification>.Update.Set(n => n.Read, true);

        var result = await _collection.UpdateManyAsync(filter, update);
        return result.ModifiedCount;
    }

    public async Task<long> GetUnreadCountAsync(string userId)
    {
        var filter = Builders<Notification>.Filter.And(
            Builders<Notification>.Filter.Eq(n => n.UserId, userId),
            Builders<Notification>.Filter.Eq(n => n.Read, false));

        return await _collection.CountDocumentsAsync(filter);
    }
}
