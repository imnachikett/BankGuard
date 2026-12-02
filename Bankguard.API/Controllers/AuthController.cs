using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Bankguard.API.Data;
using Bankguard.API.Models;
using Bankguard.API.DTOs;
using Bankguard.API.Services;
using Microsoft.AspNetCore.RateLimiting;

namespace Bankguard.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly BankDbContext _context;

        private readonly TokenService _tokenService;

        private readonly IPasswordHasher<User> _passwordHasher;

        public AuthController(
            BankDbContext context,
            TokenService tokenService,
            IPasswordHasher<User> passwordHasher)
        {
            _context = context;
            _tokenService = tokenService;
            _passwordHasher = passwordHasher;
        }

        // Register customer
        [AllowAnonymous]
        [HttpPost("register")]
        public IActionResult Register(RegisterDTO dto)
        {
            string username =
                dto.Username.Trim().ToLowerInvariant();

            if (username.Length < 3)
            {
                return BadRequest("Invalid username");
            }

            if (_context.Users.Any(
                u => u.Username == username))
            {
                return Conflict("Username already exists");
            }

            if (_context.Customers.Any(
                c => c.Email == dto.Email))
            {
                return Conflict("Email already registered");
            }

            Customer customer = new Customer();

            customer.Name = dto.Name;
            customer.Email = dto.Email;
            customer.Phone = dto.Phone;
            customer.IsActive = true;

            User user = new User();

            user.Username = username;
            user.Role = "Customer";
            user.Customer = customer;
            user.IsActive = true;

            user.PasswordHash =
                _passwordHasher.HashPassword(
                    user, dto.Password);

            _context.Users.Add(user);

            try
            {
                _context.SaveChanges();
            }
            catch (DbUpdateException)
            {
                return Conflict("Registration could not be completed");
            }

            return StatusCode(201, new
            {
                Message = "Registration successful",
                user.Id,
                user.Username,
                user.Role,
                user.CustomerId
            });
        }

        // Login
        [AllowAnonymous]
        [EnableRateLimiting("LoginPolicy")]
        [HttpPost("login")]
        public IActionResult Login(LoginDTO dto)
        {
            string username =
                dto.Username.Trim().ToLowerInvariant();

            User? user = _context.Users
                .FirstOrDefault(u =>
                    u.Username == username);

            if (user == null || !user.IsActive)
            {
                return Unauthorized("Invalid credentials");
            }

            var result =
                _passwordHasher.VerifyHashedPassword(
                    user,
                    user.PasswordHash,
                    dto.Password);

            if (result == PasswordVerificationResult.Failed)
            {
                return Unauthorized("Invalid credentials");
            }

            if (result ==
                PasswordVerificationResult.SuccessRehashNeeded)
            {
                user.PasswordHash =
                    _passwordHasher.HashPassword(
                        user, dto.Password);

                _context.SaveChanges();
            }

            string token =
                _tokenService.GenerateToken(user);

            return Ok(new
            {
                Message = "Login successful",
                user.Username,
                user.Role,
                user.CustomerId,
                Token = token
            });
        }


        [Authorize]
        [HttpGet("profile")]
        public IActionResult GetProfile()
        {
            return Ok(new
            {
                Username = User.Identity?.Name,
                IsAuthenticated = User.Identity?.IsAuthenticated,
                IsCustomer = User.IsInRole("Customer"),
                IsAdmin = User.IsInRole("Admin")
            });
        }



    }
}