using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IProgramRepository
{
    Task<(List<ProgramEntity> Items, long Total)> GetAllAsync(int page, int pageSize, string? search);
    Task<ProgramEntity?> GetByIdAsync(string id);
    Task<ProgramEntity> CreateAsync(ProgramEntity entity);
    Task<ProgramEntity?> UpdateAsync(string id, ProgramEntity entity);
    Task<bool> DeleteAsync(string id);
    Task<ProgramEntity?> FindByNameAndOwnerAsync(string name, string owner);
}

public class ProgramRepository : IProgramRepository
{
    private readonly IMongoCollection<ProgramEntity> _collection;

    public ProgramRepository(MongoDbContext context)
    {
        _collection = context.Programs;
    }

    public async Task<(List<ProgramEntity> Items, long Total)> GetAllAsync(int page, int pageSize, string? search)
    {
        var filter = Builders<ProgramEntity>.Filter.Empty;

        if (!string.IsNullOrWhiteSpace(search))
        {
            filter = Builders<ProgramEntity>.Filter.Regex(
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

    public async Task<ProgramEntity?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<ProgramEntity>.Filter.Eq(p => p.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<ProgramEntity> CreateAsync(ProgramEntity entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        entity.UpdatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<ProgramEntity?> UpdateAsync(string id, ProgramEntity entity)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        entity.UpdatedAt = DateTime.UtcNow;

        var filter = Builders<ProgramEntity>.Filter.Eq(p => p.Id, id);
        var update = Builders<ProgramEntity>.Update
            .Set(p => p.Name, entity.Name)
            .Set(p => p.Description, entity.Description)
            .Set(p => p.StartDate, entity.StartDate)
            .Set(p => p.EndDate, entity.EndDate)
            .Set(p => p.Owner, entity.Owner)
            .Set(p => p.Tags, entity.Tags)
            .Set(p => p.Version, entity.Version)
            .Set(p => p.Status, entity.Status)
            .Set(p => p.UpdatedAt, entity.UpdatedAt);

        var options = new FindOneAndUpdateOptions<ProgramEntity>
        {
            ReturnDocument = ReturnDocument.After
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return false;

        var filter = Builders<ProgramEntity>.Filter.Eq(p => p.Id, id);
        var result = await _collection.DeleteOneAsync(filter);
        return result.DeletedCount > 0;
    }

    public async Task<ProgramEntity?> FindByNameAndOwnerAsync(string name, string owner)
    {
        var filter = Builders<ProgramEntity>.Filter.And(
            Builders<ProgramEntity>.Filter.Eq(p => p.Name, name),
            Builders<ProgramEntity>.Filter.Eq(p => p.Owner, owner));

        return await _collection.Find(filter).FirstOrDefaultAsync();
    }
}
