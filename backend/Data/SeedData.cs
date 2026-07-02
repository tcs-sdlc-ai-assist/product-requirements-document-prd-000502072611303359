using Microsoft.Extensions.Logging;
using ProgramPolicyEvidencePlatform.Data.Repositories;
using ProgramPolicyEvidencePlatform.Models;

namespace ProgramPolicyEvidencePlatform.Data;

public static class SeedData
{
    public static async Task InitializeAsync(IServiceProvider serviceProvider)
    {
        var loggerFactory = serviceProvider.GetRequiredService<ILoggerFactory>();
        var logger = loggerFactory.CreateLogger("SeedData");

        try
        {
            var userRepository = serviceProvider.GetRequiredService<IUserRepository>();

            var existingAdmin = await userRepository.GetByEmailAsync("admin@example.com");

            if (existingAdmin is null)
            {
                var adminUser = new User
                {
                    Email = "admin@example.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                    FullName = "System Administrator",
                    Role = UserRole.Admin,
                    CreatedAt = DateTime.UtcNow
                };

                await userRepository.CreateAsync(adminUser);
                logger.LogInformation("Seeded admin user: admin@example.com");
            }
            else
            {
                logger.LogInformation("Admin user already exists — skipping seed");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database");
        }
    }
}
