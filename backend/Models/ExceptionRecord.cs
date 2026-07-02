using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ProgramPolicyEvidencePlatform.Models;

public enum ExceptionSeverity
{
    Low,
    Medium,
    High
}

public enum ExceptionStatus
{
    Open,
    Approved,
    Overridden,
    Rejected
}

[BsonIgnoreExtraElements]
public class ExceptionRecord
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = null!;

    [BsonElement("evidenceId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string EvidenceId { get; set; } = string.Empty;

    [BsonElement("reason")]
    public string Reason { get; set; } = string.Empty;

    [BsonElement("severity")]
    [BsonRepresentation(BsonType.String)]
    public ExceptionSeverity Severity { get; set; }

    [BsonElement("status")]
    [BsonRepresentation(BsonType.String)]
    public ExceptionStatus Status { get; set; } = ExceptionStatus.Open;

    [BsonElement("justification")]
    public string? Justification { get; set; }

    [BsonElement("resolvedBy")]
    public string? ResolvedBy { get; set; }

    [BsonElement("resolvedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime? ResolvedAt { get; set; }

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
