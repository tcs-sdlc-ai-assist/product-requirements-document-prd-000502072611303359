using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Dtos;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(INotificationRepository notificationRepository, ILogger<NotificationService> logger)
    {
        _notificationRepository = notificationRepository;
        _logger = logger;
    }

    public async Task<Notification> CreateAsync(string userId, string title, string message)
    {
        var notification = new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            CreatedAt = DateTime.UtcNow,
            Read = false
        };

        var created = await _notificationRepository.CreateAsync(notification);

        _logger.LogInformation("Notification created for user {UserId}: {Title}", userId, title);

        return created;
    }

    public async Task<PaginatedResponse<NotificationResponse>> GetAllAsync(int page, int pageSize, string userId, bool? read)
    {
        var (items, total) = await _notificationRepository.GetAllAsync(page, pageSize, userId, read);

        var responses = items.Select(MapToResponse).ToList();

        return new PaginatedResponse<NotificationResponse>
        {
            Items = responses,
            Total = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task MarkAsReadAsync(List<string> ids)
    {
        await _notificationRepository.MarkAsReadAsync(ids);
    }

    public async Task<long> GetUnreadCountAsync(string userId)
    {
        return await _notificationRepository.GetUnreadCountAsync(userId);
    }

    private static NotificationResponse MapToResponse(Notification notification)
    {
        return new NotificationResponse
        {
            Id = notification.Id,
            UserId = notification.UserId,
            Title = notification.Title,
            Message = notification.Message,
            CreatedAt = notification.CreatedAt,
            Read = notification.Read
        };
    }
}
