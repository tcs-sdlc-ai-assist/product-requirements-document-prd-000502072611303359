using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public interface ITokenService
{
    string GenerateToken(User user);
}
