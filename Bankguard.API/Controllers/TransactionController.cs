using Microsoft.AspNetCore.Mvc;
using Bankguard.API.Data;
using Bankguard.API.Models;
using Microsoft.AspNetCore.Authorization;
namespace Bankguard.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TransactionController : ControllerBase
    {
        private readonly BankDbContext _context;

        public TransactionController(BankDbContext context)
        {
            _context = context;
        }
        private bool CanAccessAccount(Account account)
        {
            if (User.IsInRole("Admin"))
            {
                return true;
            }

            string? claim = User.FindFirst("CustomerId")?.Value;

            return int.TryParse(claim, out int customerId)
                && account.CustomerId == customerId;
        }


        // Get all transactions

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetAllTransactions()
        {
            var transactions = _context.Transactions
                .OrderByDescending(t => t.CreatedAt)
                .ToList();

            return Ok(transactions);
        }

        // Get transactions by account ID
        [HttpGet("account/{id}")]
        public IActionResult GetTransactionsByAccount(int id)
        {
            Account? account = _context.Accounts.Find(id);

            if (account == null)
            {
                return NotFound("Account not found");
            }
            if (!CanAccessAccount(account))
            {
                return Forbid();
            }

            var transactions = _context.Transactions
                .Where(t => t.AccountId == id)
                .OrderByDescending(t => t.CreatedAt)
                .Select(t => new
                {
                    t.Id,
                    t.ReferenceNumber,
                    t.TransactionType,
                    t.Amount,
                    t.BalanceBefore,
                    t.BalanceAfter,
                    t.CreatedAt
                })
                .ToList();

            return Ok(transactions);
        }
        [HttpGet("{id}")]
        public IActionResult GetTransactionById(int id)
        {
            Transaction? transaction =
                _context.Transactions.Find(id);

            if (transaction == null)
            {
                return NotFound("Transaction not found");
            }

            Account? account =
                _context.Accounts.Find(transaction.AccountId);

            if (account == null)
            {
                return NotFound("Account not found");
            }

            if (!CanAccessAccount(account))
            {
                return Forbid();
            }

            return Ok(new
            {
                transaction.Id,
                transaction.AccountId,
                transaction.TransactionType,
                transaction.Amount,
                transaction.BalanceBefore,
                transaction.BalanceAfter,
                transaction.ReferenceNumber,
                transaction.CreatedAt
            });
        }
    }
}