using MongoDB.Bson;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data.Repositories;

public interface IUserRepository
{
    Task<User> CreateAsync(User entity);
    Task<User?> GetByIdAsync(string id);
    Task<User?> GetByEmailAsync(string email);
    Task<User?> UpdateAsync(string id, User entity);
}

public class UserRepository : IUserRepository
{
    private readonly IMongoCollection<User> _collection;

    public UserRepository(MongoDbContext context)
    {
        _collection = context.Users;
    }

    public async Task<User> CreateAsync(User entity)
    {
        entity.CreatedAt = DateTime.UtcNow;
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<User?> GetByIdAsync(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<User>.Filter.Eq(u => u.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        var filter = Builders<User>.Filter.Eq(u => u.Email, email);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<User?> UpdateAsync(string id, User entity)
    {
        if (!ObjectId.TryParse(id, out _))
            return null;

        var filter = Builders<User>.Filter.Eq(u => u.Id, id);
        var update = Builders<User>.Update
            .Set(u => u.Email, entity.Email)
            .Set(u => u.PasswordHash, entity.PasswordHash)
            .Set(u => u.FullName, entity.FullName)
            .Set(u => u.Role, entity.Role);

        var options = new FindOneAndUpdateOptions<User>
        {
            ReturnDocument = ReturnDocument.After
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options);
    }
}
