using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ProgramPolicyEvidencePlatform.Models;

[BsonIgnoreExtraElements]
public class VersionHistory
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = null!;

    [BsonElement("entityType")]
    public string EntityType { get; set; } = string.Empty;

    [BsonElement("entityId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string EntityId { get; set; } = string.Empty;

    [BsonElement("version")]
    public int Version { get; set; }

    [BsonElement("changes")]
    public string Changes { get; set; } = string.Empty;

    [BsonElement("changedBy")]
    public string ChangedBy { get; set; } = string.Empty;

    [BsonElement("changedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
}
