using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IPolicyRepository
{
    Task<(List<Policy> Items, long Total)> GetAllAsync(int page, int pageSize, string? search);
    Task<Policy?> GetByIdAsync(string id);
    Task<Policy> CreateAsync(Policy entity);
    Task<Policy?> UpdateAsync(string id, Policy entity);
    Task<bool> DeleteAsync(string id);
    Task<Policy?> FindByNameAndOwnerAsync(string name, string owner);
}

public class PolicyRepository : IPolicyRepository
{
    private readonly IMongoCollection<Policy> _collection;

    public PolicyRepository(MongoDbContext context)
    {
        _collection = context.Policies;
    }

    public async Task<(List<Policy> Items, long Total)> GetAllAsync(int page, int pageSize, string? search)
    {
        var filter = Builders<Policy>.Filter.Empty;

        if (!string.IsNullOrWhiteSpace(search))
        {
            filter = Builders<Policy>.Filter.Regex(
                p => p.Name,
                new BsonRegularExpression(search, "i"));
        }

        var total = await _collection.CountDocumentsAsync(filter);

        var items = await _collection
            .Find(filter)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .SortByDescending(p => p.CreatedAt)
            .ToListAsync();

        return (items, total);
    }

    public async Task<Policy?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<Policy>.Filter.Eq(p => p.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<Policy> CreateAsync(Policy entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        entity.UpdatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<Policy?> UpdateAsync(string id, Policy entity)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        entity.UpdatedAt = DateTime.UtcNow;

        var filter = Builders<Policy>.Filter.Eq(p => p.Id, id);
        var update = Builders<Policy>.Update
            .Set(p => p.Name, entity.Name)
            .Set(p => p.Description, entity.Description)
            .Set(p => p.EffectiveDate, entity.EffectiveDate)
            .Set(p => p.ExpiryDate, entity.ExpiryDate)
            .Set(p => p.Owner, entity.Owner)
            .Set(p => p.Tags, entity.Tags)
            .Set(p => p.Version, entity.Version)
            .Set(p => p.Status, entity.Status)
            .Set(p => p.UpdatedAt, entity.UpdatedAt);

        var options = new FindOneAndUpdateOptions<Policy>
        {
            ReturnDocument = ReturnDocument.After
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return false;

        var filter = Builders<Policy>.Filter.Eq(p => p.Id, id);
        var result = await _collection.DeleteOneAsync(filter);
        return result.DeletedCount > 0;
    }

    public async Task<Policy?> FindByNameAndOwnerAsync(string name, string owner)
    {
        var filter = Builders<Policy>.Filter.And(
            Builders<Policy>.Filter.Eq(p => p.Name, name),
            Builders<Policy>.Filter.Eq(p => p.Owner, owner));

        return await _collection.Find(filter).FirstOrDefaultAsync();
    }
}
