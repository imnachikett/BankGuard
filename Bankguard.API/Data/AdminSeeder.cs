using Microsoft.AspNetCore.Identity;
using Bankguard.API.Models;

namespace Bankguard.API.Data
{
    public static class AdminSeeder
    {
        public static void Seed(IServiceProvider services)
        {
            var context =
                services.GetRequiredService<BankDbContext>();

            var hasher =
                services.GetRequiredService<IPasswordHasher<User>>();

            var configuration =
                services.GetRequiredService<IConfiguration>();

            string? username =
                configuration["Admin:Username"];

            string? password =
                configuration["Admin:Password"];

            if (string.IsNullOrWhiteSpace(username) ||
                string.IsNullOrWhiteSpace(password))
            {
                return;
            }

            username = username.Trim().ToLowerInvariant();

            if (context.Users.Any(u => u.Username == username))
            {
                return;
            }

            User admin = new User();

            admin.Username = username;
            admin.Role = "Admin";
            admin.IsActive = true;
            admin.CustomerId = null;

            admin.PasswordHash =
                hasher.HashPassword(admin, password);

            context.Users.Add(admin);

            context.SaveChanges();
        }
    }
}