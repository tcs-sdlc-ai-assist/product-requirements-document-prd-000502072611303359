using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IProgramService
{
    Task<PaginatedResponse<ProgramResponse>> GetAllAsync(int page, int pageSize, string? search);
    Task<ProgramResponse> GetByIdAsync(string id);
    Task<ProgramResponse> CreateAsync(CreateProgramRequest request, string userId);
    Task<ProgramResponse> UpdateAsync(string id, UpdateProgramRequest request, string userId);
    Task<List<VersionHistoryResponse>> GetVersionsAsync(string id);
}
