using ProgramPolicyEvidencePlatform.Dtos;

namespace ProgramPolicyEvidencePlatform.Services;

public interface IValidationService
{
    Task<ValidationResultResponse> ValidateAsync(string evidenceId, string userId);
}
