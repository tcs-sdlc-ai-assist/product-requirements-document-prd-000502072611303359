namespace ProgramPolicyEvidencePlatform.Services;

public interface IAccessControlService
{
    List<string> GetAllRoles();
    bool HasRole(string userRole, params string[] allowedRoles);
}
