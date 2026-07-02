using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IExceptionRepository
{
    Task<(List<ExceptionRecord> Items, long Total)> GetAllAsync(int page, int pageSize, string? status, string? severity);
    Task<ExceptionRecord?> GetByIdAsync(string id);
    Task<ExceptionRecord> CreateAsync(ExceptionRecord entity);
    Task<ExceptionRecord?> UpdateAsync(string id, ExceptionRecord entity);
    Task<List<ExceptionRecord>> GetByEvidenceIdAsync(string evidenceId);
}

public class ExceptionRepository : IExceptionRepository
{
    private readonly IMongoCollection<ExceptionRecord> _collection;

    public ExceptionRepository(MongoDbContext context)
    {
        _collection = context.Exceptions;
    }

    public async Task<(List<ExceptionRecord> Items, long Total)> GetAllAsync(
        int page, int pageSize, string? status, string? severity)
    {
        var filters = new List<FilterDefinition<ExceptionRecord>>();

        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<ExceptionStatus>(status, true, out var parsedStatus))
        {
            filters.Add(Builders<ExceptionRecord>.Filter.Eq(e => e.Status, parsedStatus));
        }

        if (!string.IsNullOrWhiteSpace(severity) && Enum.TryParse<ExceptionSeverity>(severity, true, out var parsedSeverity))
        {
            filters.Add(Builders<ExceptionRecord>.Filter.Eq(e => e.Severity, parsedSeverity));
        }

        var filter = filters.Count > 0
            ? Builders<ExceptionRecord>.Filter.And(filters)
            : Builders<ExceptionRecord>.Filter.Empty;

        var total = await _collection.CountDocumentsAsync(filter);

        var items = await _collection
            .Find(filter)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .SortByDescending(e => e.CreatedAt)
            .ToListAsync();

        return (items, total);
    }

    public async Task<ExceptionRecord?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<ExceptionRecord>.Filter.Eq(e => e.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<ExceptionRecord> CreateAsync(ExceptionRecord entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<ExceptionRecord?> UpdateAsync(string id, ExceptionRecord entity)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<ExceptionRecord>.Filter.Eq(e => e.Id, id);
        var update = Builders<ExceptionRecord>.Update
            .Set(e => e.Reason, entity.Reason)
            .Set(e => e.Severity, entity.Severity)
            .Set(e => e.Status, entity.Status)
            .Set(e => e.Justification, entity.Justification)
            .Set(e => e.ResolvedBy, entity.ResolvedBy)
            .Set(e => e.ResolvedAt, entity.ResolvedAt);

        var options = new FindOneAndUpdateOptions<ExceptionRecord>
        {
            ReturnDocument = ReturnDocument.After
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options);
    }

    public async Task<List<ExceptionRecord>> GetByEvidenceIdAsync(string evidenceId)
    {
        if (!ObjectId.TryParse(evidenceId, out _))
            return new List<ExceptionRecord>();

        var filter = Builders<ExceptionRecord>.Filter.Eq(e => e.EvidenceId, evidenceId);
        return await _collection
            .Find(filter)
            .SortByDescending(e => e.CreatedAt)
            .ToListAsync();
    }
}
