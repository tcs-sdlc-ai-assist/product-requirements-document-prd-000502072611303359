namespace ProgramPolicyEvidencePlatform.Services;

public class AccessControlService : IAccessControlService
{
    private static readonly List<string> Roles = new()
    {
        "Admin",
        "Manager",
        "Reviewer",
        "Viewer"
    };

    public List<string> GetAllRoles()
    {
        return new List<string>(Roles);
    }

    public bool HasRole(string userRole, params string[] allowedRoles)
    {
        if (string.IsNullOrWhiteSpace(userRole) || allowedRoles is null || allowedRoles.Length == 0)
        {
            return false;
        }

        return allowedRoles.Any(role =>
            string.Equals(role, userRole, StringComparison.OrdinalIgnoreCase));
    }
}
