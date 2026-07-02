using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IPolicyService
{
    Task<PaginatedResponse<PolicyResponse>> GetAllAsync(int page, int pageSize, string? search);
    Task<PolicyResponse> GetByIdAsync(string id);
    Task<PolicyResponse> CreateAsync(CreatePolicyRequest request, string userId);
    Task<PolicyResponse> UpdateAsync(string id, UpdatePolicyRequest request, string userId);
    Task<List<VersionHistoryResponse>> GetVersionsAsync(string id);
}
