using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Bankguard.API.Data;
using Microsoft.AspNetCore.Authorization;
using Bankguard.API.Models;

namespace Bankguard.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly BankDbContext _context;

        public AdminController(BankDbContext context)
        {
            _context = context;
        }

        // Freeze account
        [HttpPut("account/{id}/freeze")]
        public IActionResult FreezeAccount(int id)
        {
            Account? account = _context.Accounts.Find(id);

            if (account == null)
            {
                return NotFound("Account not found");
            }

            if (!account.IsActive)
            {
                return BadRequest("Account already inactive");
            }

            account.IsActive = false;

            try
            {
                _context.SaveChanges();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Conflict("Account modified. Please retry.");
            }

            return Ok(new
            {
                Message = "Account frozen successfully",
                account.Id,
                account.IsActive
            });
        }

        // Unfreeze account
        [HttpPut("account/{id}/unfreeze")]
        public IActionResult UnfreezeAccount(int id)
        {
            Account? account = _context.Accounts.Find(id);

            if (account == null)
            {
                return NotFound("Account not found");
            }

            if (account.IsActive)
            {
                return BadRequest("Account already active");
            }

            account.IsActive = true;

            try
            {
                _context.SaveChanges();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Conflict("Account modified. Please retry.");
            }

            return Ok(new
            {
                Message = "Account unfrozen successfully",
                account.Id,
                account.IsActive
            });
        }

        // Dashboard statistics
        [HttpGet("dashboard")]
        public IActionResult GetDashboard()
        {
            return Ok(new
            {
                TotalCustomers = _context.Customers.Count(),

                TotalAccounts = _context.Accounts.Count(),

                ActiveAccounts = _context.Accounts
                    .Count(a => a.IsActive),

                FrozenAccounts = _context.Accounts
                    .Count(a => !a.IsActive),

                TotalBalance = _context.Accounts
                    .Sum(a => a.Balance),

                TotalTransactions = _context.Transactions.Count(),

                TotalFraudAlerts = _context.FraudAlerts.Count(),

                PendingAlerts = _context.FraudAlerts
                    .Count(f => f.Status == "Pending"),

                ConfirmedAlerts = _context.FraudAlerts
                    .Count(f => f.Status == "Confirmed"),

                DismissedAlerts = _context.FraudAlerts
                    .Count(f => f.Status == "Dismissed")
            });
        }
    }
}