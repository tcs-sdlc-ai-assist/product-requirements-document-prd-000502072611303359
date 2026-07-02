using Microsoft.Extensions.Configuration;
using MongoDB.Driver;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data;

public class MongoDbContext
{
    private readonly IMongoDatabase _database;

    public MongoDbContext(IConfiguration configuration)
    {
        var connectionString = configuration["MongoDB:ConnectionString"]
            ?? throw new InvalidOperationException("MongoDB:ConnectionString is missing from configuration.");
        var databaseName = configuration["MongoDB:DatabaseName"]
            ?? throw new InvalidOperationException("MongoDB:DatabaseName is missing from configuration.");

        var client = new MongoClient(connectionString);
        _database = client.GetDatabase(databaseName);
    }

    public IMongoCollection<ProgramEntity> Programs => _database.GetCollection<ProgramEntity>("programs");
    public IMongoCollection<Policy> Policies => _database.GetCollection<Policy>("policies");
    public IMongoCollection<VersionHistory> VersionHistories => _database.GetCollection<VersionHistory>("versionHistories");
    public IMongoCollection<Evidence> Evidence => _database.GetCollection<Evidence>("evidence");
    public IMongoCollection<ValidationResult> ValidationResults => _database.GetCollection<ValidationResult>("validationResults");
    public IMongoCollection<ExceptionRecord> Exceptions => _database.GetCollection<ExceptionRecord>("exceptions");
    public IMongoCollection<AuditLog> AuditLogs => _database.GetCollection<AuditLog>("auditLogs");
    public IMongoCollection<Notification> Notifications => _database.GetCollection<Notification>("notifications");
    public IMongoCollection<ExportJob> ExportJobs => _database.GetCollection<ExportJob>("exportJobs");
    public IMongoCollection<User> Users => _database.GetCollection<User>("users");

    public async Task CreateIndexesAsync()
    {
        // Users: unique index on Email
        var userEmailIndex = new CreateIndexModel<User>(
            Builders<User>.IndexKeys.Ascending(u => u.Email),
            new CreateIndexOptions { Unique = true });
        try
        {
            await Users.Indexes.CreateOneAsync(userEmailIndex);
        }
        catch (MongoCommandException ex) when (ex.Code is 85 or 86)
        {
            await Users.Indexes.DropOneAsync("Email_1");
            await Users.Indexes.CreateOneAsync(userEmailIndex);
        }

        // Evidence: index on FileHash
        var evidenceFileHashIndex = new CreateIndexModel<Evidence>(
            Builders<Evidence>.IndexKeys.Ascending(e => e.FileHash));
        try
        {
            await Evidence.Indexes.CreateOneAsync(evidenceFileHashIndex);
        }
        catch (MongoCommandException ex) when (ex.Code is 85 or 86)
        {
            await Evidence.Indexes.DropOneAsync("FileHash_1");
            await Evidence.Indexes.CreateOneAsync(evidenceFileHashIndex);
        }

        // Programs: compound index on Name + Owner
        var programNameOwnerIndex = new CreateIndexModel<ProgramEntity>(
            Builders<ProgramEntity>.IndexKeys
                .Ascending(p => p.Name)
                .Ascending(p => p.Owner));
        try
        {
            await Programs.Indexes.CreateOneAsync(programNameOwnerIndex);
        }
        catch (MongoCommandException ex) when (ex.Code is 85 or 86)
        {
            await Programs.Indexes.DropOneAsync("Name_1_Owner_1");
            await Programs.Indexes.CreateOneAsync(programNameOwnerIndex);
        }

        // Policies: compound index on Name + Owner
        var policyNameOwnerIndex = new CreateIndexModel<Policy>(
            Builders<Policy>.IndexKeys
                .Ascending(p => p.Name)
                .Ascending(p => p.Owner));
        try
        {
            await Policies.Indexes.CreateOneAsync(policyNameOwnerIndex);
        }
        catch (MongoCommandException ex) when (ex.Code is 85 or 86)
        {
            await Policies.Indexes.DropOneAsync("Name_1_Owner_1");
            await Policies.Indexes.CreateOneAsync(policyNameOwnerIndex);
        }
    }
}
