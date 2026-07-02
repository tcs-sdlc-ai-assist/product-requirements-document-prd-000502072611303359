using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public interface INotificationService
{
    Task<Notification> CreateAsync(string userId, string title, string message);
    Task<PaginatedResponse<NotificationResponse>> GetAllAsync(int page, int pageSize, string userId, bool? read);
    Task MarkAsReadAsync(List<string> ids);
    Task<long> GetUnreadCountAsync(string userId);
}
