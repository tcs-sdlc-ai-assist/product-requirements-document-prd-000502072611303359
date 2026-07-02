using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IDashboardService
{
    Task<DashboardResponse> GetAnalyticsAsync();
}
