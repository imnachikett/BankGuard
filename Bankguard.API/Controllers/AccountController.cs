using Bankguard.API.Data;
using Bankguard.API.DTOs;
using Bankguard.API.Models;
using Bankguard.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Bankguard.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AccountController : ControllerBase
    {
        private readonly BankDbContext _context;

        private readonly IAccountService _accountService;

        public AccountController(
            BankDbContext context,
            IAccountService accountService)
        {
            _context = context;
            _accountService = accountService;
        }
        private bool OwnsCustomer(int customerId)
        {
            if (User.IsInRole("Admin"))
            {
                return true;
            }

            string? claim = User.FindFirst("CustomerId")?.Value;

            return int.TryParse(claim, out int currentCustomerId)
                && currentCustomerId == customerId;
        }

        private bool CanAccessAccount(Account account)
        {
            return OwnsCustomer(account.CustomerId);
        }
        // GET - All accounts
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetAllAccounts()
        {
            return Ok(_context.Accounts.ToList());
        }

        // POST - Create account
        [HttpPost]
        public IActionResult CreateAccount(CreateAccountDTO dto)
        {
            Customer? customer =
                _context.Customers.Find(dto.CustomerId);
            if (!OwnsCustomer(dto.CustomerId))
            {
                return Forbid();
            }

            if (customer == null)
            {
                return NotFound("Customer not found");
            }

            if (!customer.IsActive)
            {
                return BadRequest("Customer is inactive");
            }

            if (dto.AccountType != "Savings" &&
                dto.AccountType != "Current")
            {
                return BadRequest("Invalid account type");
            }

            Account account = new Account();

            account.CustomerId = dto.CustomerId;

            account.AccountType = dto.AccountType;

            account.AccountNumber =
                Guid.NewGuid().ToString("N");

            account.Balance = 0;
            account.IsActive = true;
            account.CreatedAt = DateTime.UtcNow;

            _context.Accounts.Add(account);

            _context.SaveChanges();

            return CreatedAtAction(
                nameof(GetAccountById),
                new { id = account.Id },
                new
                {
                    account.Id,
                    account.CustomerId,
                    account.AccountNumber,
                    account.AccountType,
                    account.Balance,
                    account.IsActive,
                    account.CreatedAt
                });
        }

        // GET - Account by ID
        [HttpGet("{id}")]
        public IActionResult GetAccountById(int id)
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

            return Ok(account);
        }

        // GET - All accounts of a customer
        [HttpGet("customer/{id}")]
        public IActionResult GetAccountsByCustomerId(int id)
        {
            Customer? customer = _context.Customers.Find(id);
            if (!OwnsCustomer(id))
            {
                return Forbid();
            }

            if (customer == null)
            {
                return NotFound("Customer not found");
            }

            var accounts = _context.Accounts
                .Where(a => a.CustomerId == id)
                .Select(a => new
                {
                    a.Id,
                    a.CustomerId,
                    a.AccountNumber,
                    a.AccountType,
                    a.Balance,
                    a.IsActive,
                    a.CreatedAt
                })
                .ToList();

            return Ok(accounts);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("{id}/deposit")]
        public IActionResult Deposit(int id, TransactionDTO dto)
        {
            var result = _accountService.Deposit(id, dto.Amount);

            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("{id}/withdraw")]
        public IActionResult Withdraw(int id, TransactionDTO dto)
        {
            Account? account = _context.Accounts.Find(id);

            if (account == null)
                return NotFound("Account not found");

            if (!CanAccessAccount(account))
                return Forbid();

            var result = _accountService.Withdraw(id, dto.Amount);

            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("transfer")]
        public IActionResult Transfer(TransferDTO dto)
        {
            Account? sender =
                _context.Accounts.Find(dto.SenderAccountId);

            if (sender == null)
                return NotFound("Sender account not found");

            if (!CanAccessAccount(sender))
                return Forbid();

            var result = _accountService.Transfer(
                dto.SenderAccountId,
                dto.ReceiverAccountId,
                dto.Amount);

            return StatusCode(result.StatusCode, result);
        }

        [Authorize(Roles = "Customer")]
        [HttpGet("myaccounts")]
        public IActionResult GetMyAccounts()
        {
            string? claim = User.FindFirst("CustomerId")?.Value;

            if (!int.TryParse(claim, out int customerId))
            {
                return Forbid();
            }

            var accounts = _context.Accounts
                .Where(a => a.CustomerId == customerId)
                .Select(a => new
                {
                    a.Id,
                    a.AccountNumber,
                    a.AccountType,
                    a.Balance,
                    a.IsActive,
                    a.CreatedAt
                })
                .ToList();

            return Ok(accounts);
        }
    }
}