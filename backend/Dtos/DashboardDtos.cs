namespace ProgramPolicyEvidencePlatform.Dtos;

public record DashboardResponse
{
    public EvidenceStatusCountsDto EvidenceStatusCounts { get; init; } = new();
    public ExceptionRateCountsDto ExceptionRateCounts { get; init; } = new();
    public List<AuditLogResponse> RecentActivity { get; init; } = new();
    public int TotalPrograms { get; init; }
    public int TotalPolicies { get; init; }
    public int TotalEvidence { get; init; }
    public int PendingExceptions { get; init; }
}

public record EvidenceStatusCountsDto
{
    public int Uploaded { get; init; }
    public int Validated { get; init; }
    public int Failed { get; init; }
}

public record ExceptionRateCountsDto
{
    public int Low { get; init; }
    public int Medium { get; init; }
    public int High { get; init; }
}
