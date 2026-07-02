using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ProgramPolicyEvidencePlatform.Models;

public enum EvidenceStatus
{
    Uploaded,
    Validated,
    Failed
}

[BsonIgnoreExtraElements]
public class Evidence
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = null!;

    [BsonElement("programId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string ProgramId { get; set; } = string.Empty;

    [BsonElement("policyId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string PolicyId { get; set; } = string.Empty;

    [BsonElement("fileName")]
    public string FileName { get; set; } = string.Empty;

    [BsonElement("fileHash")]
    public string FileHash { get; set; } = string.Empty;

    [BsonElement("uploadedBy")]
    public string UploadedBy { get; set; } = string.Empty;

    [BsonElement("uploadedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("status")]
    [BsonRepresentation(BsonType.String)]
    public EvidenceStatus Status { get; set; } = EvidenceStatus.Uploaded;

    [BsonElement("preview")]
    public List<Dictionary<string, string>>? Preview { get; set; }

    [BsonElement("validationId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? ValidationId { get; set; }

    [BsonElement("version")]
    public int Version { get; set; } = 1;
}
