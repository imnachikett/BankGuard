using Microsoft.EntityFrameworkCore;
using Bankguard.API.Data;
using Bankguard.API.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Bankguard.API.Middleware;
using Bankguard.API.Models;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

namespace Bankguard.API
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Controllers
            builder.Services.AddControllers();

            // Database connection
            builder.Services.AddDbContext<BankDbContext>(
                options => options.UseSqlServer(
                    builder.Configuration
                    .GetConnectionString("BankConnection")));

            builder.Services.AddOpenApi();

            // Dependency injection
            builder.Services.AddScoped<FraudDetectionService>();

            builder.Services.AddScoped<TokenService>();

            builder.Services.AddScoped<
                IAccountService, AccountService>();

            builder.Services.AddScoped<
                IPasswordHasher<User>, PasswordHasher<User>>();

            // JWT Authentication
            builder.Services
                .AddAuthentication(
                    JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters =
                        new TokenValidationParameters
                        {
                            ValidateIssuer = true,
                            ValidateAudience = true,
                            ValidateLifetime = true,
                            ValidateIssuerSigningKey = true,

                            ValidIssuer =
                                builder.Configuration["Jwt:Issuer"],

                            ValidAudience =
                                builder.Configuration["Jwt:Audience"],

                            IssuerSigningKey =
                                new SymmetricSecurityKey(
                                    Encoding.UTF8.GetBytes(
                                        builder.Configuration["Jwt:Key"]!)),

                            ClockSkew = TimeSpan.Zero
                        };
                });

            // Authorization
            builder.Services.AddAuthorization();

            // Login rate limiting
            builder.Services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = 429;

                options.AddPolicy("LoginPolicy", context =>
                    RateLimitPartition.GetFixedWindowLimiter(
                        partitionKey:
                            context.Connection.RemoteIpAddress?
                            .ToString() ?? "unknown",

                        factory: key =>
                            new FixedWindowRateLimiterOptions
                            {
                                PermitLimit = 5,
                                Window = TimeSpan.FromMinutes(1),
                                QueueLimit = 0,
                                AutoReplenishment = true
                            }));
            });

            // CORS for React
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("ReactPolicy", policy =>
                {
                    policy.WithOrigins("http://localhost:5173")
                          .AllowAnyHeader()
                          .AllowAnyMethod();
                });
            });

            var app = builder.Build();

            // Global exception handling
            app.UseMiddleware<ExceptionMiddleware>();

            // Seed administrator
            if (app.Environment.IsDevelopment())
            {
                using (var scope = app.Services.CreateScope())
                {
                    AdminSeeder.Seed(scope.ServiceProvider);
                }

                app.MapOpenApi();
            }

            // HTTP request pipeline
            app.UseHttpsRedirection();

            app.UseRouting();

            app.UseCors("ReactPolicy");

            app.UseRateLimiter();

            app.UseAuthentication();

            app.UseAuthorization();

            app.MapControllers();

            app.Run();
        }
    }
}