using Bankguard.API.Data;
using Bankguard.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Bankguard.API.Services
{
    public class AccountService : IAccountService
    {
        private readonly BankDbContext _context;

        private readonly FraudDetectionService _fraudService;

        private const decimal MaxBalance =
            9999999999999999.99m;

        public AccountService(
            BankDbContext context,
            FraudDetectionService fraudService)
        {
            _context = context;
            _fraudService = fraudService;
        }

        private ServiceResult Fail(string message, int code = 400)
        {
            return new ServiceResult
            {
                Success = false,
                Message = message,
                StatusCode = code
            };
        }

        private bool IsValidAmount(decimal amount)
        {
            return amount > 0 &&
                   amount <= MaxBalance &&
                   decimal.Round(amount, 2) == amount;
        }

        // Deposit
        public ServiceResult Deposit(int accountId, decimal amount)
        {
            Account? account =
                _context.Accounts.Find(accountId);

            if (account == null)
                return Fail("Account not found", 404);

            if (!account.IsActive)
                return Fail("Account is inactive");

            if (!IsValidAmount(amount))
                return Fail("Invalid deposit amount");

            if (amount > MaxBalance - account.Balance)
                return Fail("Balance limit exceeded");

            decimal oldBalance = account.Balance;

            account.Balance += amount;

            Transaction transaction = new Transaction
            {
                AccountId = account.Id,
                TransactionType = "Deposit",
                Amount = amount,
                BalanceBefore = oldBalance,
                BalanceAfter = account.Balance,
                ReferenceNumber = Guid.NewGuid().ToString("N")
            };

            _context.Transactions.Add(transaction);

            try
            {
                _context.SaveChanges();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Fail("Account modified. Please retry.", 409);
            }

            return new ServiceResult
            {
                Success = true,
                Message = "Deposit successful",
                StatusCode = 200,
                Data = new
                {
                    transaction.ReferenceNumber,
                    transaction.Amount,
                    transaction.BalanceBefore,
                    transaction.BalanceAfter
                }
            };
        }

        // Withdrawal
        public ServiceResult Withdraw(int accountId, decimal amount)
        {
            Account? account =
                _context.Accounts.Find(accountId);

            if (account == null)
                return Fail("Account not found", 404);

            if (!account.IsActive)
                return Fail("Account is inactive");

            if (!IsValidAmount(amount))
                return Fail("Invalid withdrawal amount");

            if (account.Balance < amount)
                return Fail("Insufficient balance");

            if (account.AccountType == "Savings" &&
                account.Balance - amount < 1000)
            {
                return Fail("Minimum balance of Rs.1000 required");
            }

            FraudAlert? alert = _fraudService.CheckFraud(
                account.Id, amount, "Withdrawal");

            if (alert != null)
            {
                return new ServiceResult
                {
                    Success = false,
                    StatusCode = 400,
                    Message = "Transaction blocked",
                    Data = new
                    {
                        alert.Reason,
                        alert.RiskScore
                    }
                };
            }

            decimal oldBalance = account.Balance;

            account.Balance -= amount;

            Transaction transaction = new Transaction
            {
                AccountId = account.Id,
                TransactionType = "Withdrawal",
                Amount = amount,
                BalanceBefore = oldBalance,
                BalanceAfter = account.Balance,
                ReferenceNumber = Guid.NewGuid().ToString("N")
            };

            _context.Transactions.Add(transaction);

            try
            {
                _context.SaveChanges();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Fail("Account modified. Please retry.", 409);
            }

            return new ServiceResult
            {
                Success = true,
                StatusCode = 200,
                Message = "Withdrawal successful",
                Data = new
                {
                    transaction.ReferenceNumber,
                    transaction.Amount,
                    transaction.BalanceBefore,
                    transaction.BalanceAfter
                }
            };
        }

        // Fund transfer
        public ServiceResult Transfer(
            int senderAccountId,
            int receiverAccountId,
            decimal amount)
        {
            if (!IsValidAmount(amount))
                return Fail("Invalid transfer amount");

            if (senderAccountId == receiverAccountId)
                return Fail("Cannot transfer to same account");

            Account? sender =
                _context.Accounts.Find(senderAccountId);

            Account? receiver =
                _context.Accounts.Find(receiverAccountId);

            if (sender == null || receiver == null)
                return Fail("Account not found", 404);

            if (!sender.IsActive || !receiver.IsActive)
                return Fail("Account is inactive");

            if (sender.Balance < amount)
                return Fail("Insufficient balance");

            if (sender.AccountType == "Savings" &&
                sender.Balance - amount < 1000)
            {
                return Fail("Minimum balance of Rs.1000 required");
            }

            if (amount > MaxBalance - receiver.Balance)
                return Fail("Receiver balance limit exceeded");

            FraudAlert? alert = _fraudService.CheckFraud(
                sender.Id, amount, "Transfer");

            if (alert != null)
            {
                return new ServiceResult
                {
                    Success = false,
                    StatusCode = 400,
                    Message = "Transaction blocked",
                    Data = new
                    {
                        alert.Reason,
                        alert.RiskScore
                    }
                };
            }

            decimal senderOldBalance = sender.Balance;
            decimal receiverOldBalance = receiver.Balance;

            sender.Balance -= amount;
            receiver.Balance += amount;

            string reference =
                Guid.NewGuid().ToString("N");

            Transaction debit = new Transaction
            {
                AccountId = sender.Id,
                TransactionType = "Transfer Debit",
                Amount = amount,
                BalanceBefore = senderOldBalance,
                BalanceAfter = sender.Balance,
                ReferenceNumber = reference + "-DR"
            };

            Transaction credit = new Transaction
            {
                AccountId = receiver.Id,
                TransactionType = "Transfer Credit",
                Amount = amount,
                BalanceBefore = receiverOldBalance,
                BalanceAfter = receiver.Balance,
                ReferenceNumber = reference + "-CR"
            };

            _context.Transactions.AddRange(debit, credit);

            try
            {
                _context.SaveChanges();
            }
            catch (DbUpdateConcurrencyException)
            {
                return Fail("Account modified. Please retry.", 409);
            }

            return new ServiceResult
            {
                Success = true,
                StatusCode = 200,
                Message = "Transfer successful",
                Data = new
                {
                    ReferenceNumber = reference,
                    TransferredAmount = amount,
                    SenderBalance = sender.Balance,
                    ReceiverBalance = receiver.Balance
                }
            };
        }
    }
}