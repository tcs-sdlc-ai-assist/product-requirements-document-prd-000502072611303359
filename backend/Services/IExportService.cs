using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IExportService
{
    Task<ExportJobResponse> CreateAsync(CreateExportRequest request, string userId);
    Task<PaginatedResponse<ExportJobResponse>> GetAllAsync(int page, int pageSize, string userId);
    Task<(byte[] Data, string ContentType, string FileName)> DownloadAsync(string jobId, string userId);
}
