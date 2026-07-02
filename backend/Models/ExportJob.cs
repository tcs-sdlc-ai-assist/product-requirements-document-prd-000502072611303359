using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ProgramPolicyEvidencePlatform.Models;

public enum ExportJobStatus
{
    Pending,
    Processing,
    Completed,
    Failed
}

[BsonIgnoreExtraElements]
public class ExportJob
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = null!;

    [BsonElement("userId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string UserId { get; set; } = string.Empty;

    [BsonElement("entity")]
    public string Entity { get; set; } = string.Empty;

    [BsonElement("filters")]
    public string? Filters { get; set; }

    [BsonElement("format")]
    public string Format { get; set; } = string.Empty;

    [BsonElement("status")]
    [BsonRepresentation(BsonType.String)]
    public ExportJobStatus Status { get; set; } = ExportJobStatus.Pending;

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("downloadUrl")]
    public string? DownloadUrl { get; set; }
}
