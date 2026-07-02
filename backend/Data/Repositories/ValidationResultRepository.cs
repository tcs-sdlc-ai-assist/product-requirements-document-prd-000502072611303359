using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IValidationResultRepository
{
    Task<ValidationResult> CreateAsync(ValidationResult entity);
    Task<ValidationResult?> GetByEvidenceIdAsync(string evidenceId);
}

public class ValidationResultRepository : IValidationResultRepository
{
    private readonly IMongoCollection<ValidationResult> _collection;

    public ValidationResultRepository(MongoDbContext context)
    {
        _collection = context.ValidationResults;
    }

    public async Task<ValidationResult> CreateAsync(ValidationResult entity)
    {
        entity.ValidatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<ValidationResult?> GetByEvidenceIdAsync(string evidenceId)
    {
        if (!ObjectId.TryParse(evidenceId, out _))
            return null;

        var filter = Builders<ValidationResult>.Filter.Eq(v => v.EvidenceId, evidenceId);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }
}
