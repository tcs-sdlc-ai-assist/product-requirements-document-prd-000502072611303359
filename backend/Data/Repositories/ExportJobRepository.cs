using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IExportJobRepository
{
    Task<ExportJob> CreateAsync(ExportJob entity);
    Task<ExportJob?> GetByIdAsync(string id);
    Task<ExportJob?> UpdateAsync(string id, ExportJob entity);
    Task<(List<ExportJob> Items, long Total)> GetAllAsync(int page, int pageSize, string userId);
}

public class ExportJobRepository : IExportJobRepository
{
    private readonly IMongoCollection<ExportJob> _collection;

    public ExportJobRepository(MongoDbContext context)
    {
        _collection = context.ExportJobs;
    }

    public async Task<ExportJob> CreateAsync(ExportJob entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<ExportJob?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<ExportJob>.Filter.Eq(e => e.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<ExportJob?> UpdateAsync(string id, ExportJob entity)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<ExportJob>.Filter.Eq(e => e.Id, id);
        var update = Builders<ExportJob>.Update
            .Set(e => e.Status, entity.Status)
            .Set(e => e.DownloadUrl, entity.DownloadUrl);

        var options = new FindOneAndUpdateOptions<ExportJob>
        {
            ReturnDocument = ReturnDocument.After
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options);
    }

    public async Task<(List<ExportJob> Items, long Total)> GetAllAsync(int page, int pageSize, string userId)
    {
        var filter = Builders<ExportJob>.Filter.Eq(e => e.UserId, userId);

        var total = await _collection.CountDocumentsAsync(filter);

        var items = await _collection
            .Find(filter)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .SortByDescending(e => e.CreatedAt)
            .ToListAsync();

        return (items, total);
    }
}
