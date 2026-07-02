using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ProgramPolicyEvidencePlatform.Models;

[BsonIgnoreExtraElements]
public class ValidationResult
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = null!;

    [BsonElement("evidenceId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string EvidenceId { get; set; } = string.Empty;

    [BsonElement("score")]
    public int Score { get; set; }

    [BsonElement("exceptions")]
    public List<string> Exceptions { get; set; } = new();

    [BsonElement("validatedBy")]
    public string ValidatedBy { get; set; } = string.Empty;

    [BsonElement("validatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime ValidatedAt { get; set; } = DateTime.UtcNow;
}
