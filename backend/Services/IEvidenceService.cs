using Microsoft.AspNetCore.Http;
using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IEvidenceService
{
    Task<PaginatedResponse<EvidenceResponse>> GetAllAsync(int page, int pageSize, string? search, string? status, string? programId, string? policyId);
    Task<EvidenceResponse> GetByIdAsync(string id);
    Task<EvidenceResponse> UploadAsync(IFormFile file, string programId, string policyId, string userId);
}
