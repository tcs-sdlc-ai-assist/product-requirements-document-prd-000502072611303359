using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IEvidenceRepository
{
    Task<(List<Evidence> Items, long Total)> GetAllAsync(int page, int pageSize, string? search, string? status, string? programId, string? policyId);
    Task<Evidence?> GetByIdAsync(string id);
    Task<Evidence> CreateAsync(Evidence entity);
    Task<Evidence?> UpdateAsync(string id, Evidence entity);
    Task<Evidence?> FindByFileHashAsync(string fileHash);
}

public class EvidenceRepository : IEvidenceRepository
{
    private readonly IMongoCollection<Evidence> _collection;

    public EvidenceRepository(MongoDbContext context)
    {
        _collection = context.Evidence;
    }

    public async Task<(List<Evidence> Items, long Total)> GetAllAsync(
        int page, int pageSize, string? search, string? status, string? programId, string? policyId)
    {
        var filters = new List<FilterDefinition<Evidence>>();

        if (!string.IsNullOrWhiteSpace(search))
        {
            filters.Add(Builders<Evidence>.Filter.Regex(
                e => e.FileName,
                new BsonRegularExpression(search, "i")));
        }

        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<EvidenceStatus>(status, true, out var parsedStatus))
        {
            filters.Add(Builders<Evidence>.Filter.Eq(e => e.Status, parsedStatus));
        }

        if (!string.IsNullOrWhiteSpace(programId) && ObjectId.TryParse(programId, out _))
        {
            filters.Add(Builders<Evidence>.Filter.Eq(e => e.ProgramId, programId));
        }

        if (!string.IsNullOrWhiteSpace(policyId) && ObjectId.TryParse(policyId, out _))
        {
            filters.Add(Builders<Evidence>.Filter.Eq(e => e.PolicyId, policyId));
        }

        var filter = filters.Count > 0
            ? Builders<Evidence>.Filter.And(filters)
            : Builders<Evidence>.Filter.Empty;

        var total = await _collection.CountDocumentsAsync(filter);

        var items = await _collection
            .Find(filter)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .SortByDescending(e => e.UploadedAt)
            .ToListAsync();

        return (items, total);
    }

    public async Task<Evidence?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<Evidence>.Filter.Eq(e => e.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<Evidence> CreateAsync(Evidence entity)
    {
        entity.UploadedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<Evidence?> UpdateAsync(string id, Evidence entity)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<Evidence>.Filter.Eq(e => e.Id, id);
        var update = Builders<Evidence>.Update
            .Set(e => e.ProgramId, entity.ProgramId)
            .Set(e => e.PolicyId, entity.PolicyId)
            .Set(e => e.FileName, entity.FileName)
            .Set(e => e.FileHash, entity.FileHash)
            .Set(e => e.UploadedBy, entity.UploadedBy)
            .Set(e => e.Status, entity.Status)
            .Set(e => e.Preview, entity.Preview)
            .Set(e => e.ValidationId, entity.ValidationId)
            .Set(e => e.Version, entity.Version);

        var options = new FindOneAndUpdateOptions<Evidence>
        {
            ReturnDocument = ReturnDocument.After
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options);
    }

    public async Task<Evidence?> FindByFileHashAsync(string fileHash)
    {
        var filter = Builders<Evidence>.Filter.Eq(e => e.FileHash, fileHash);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }
}
