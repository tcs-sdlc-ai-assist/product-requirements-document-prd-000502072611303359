using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IExceptionService
{
    Task<PaginatedResponse<ExceptionResponse>> GetAllAsync(int page, int pageSize, string? status, string? severity);
    Task<ExceptionResponse> ResolveAsync(string id, ResolveExceptionRequest request, string userId);
}
