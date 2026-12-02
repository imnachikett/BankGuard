using Bankguard.API.Data;
using Bankguard.API.Models;

namespace Bankguard.API.Services
{
    public class FraudDetectionService
    {
        private readonly BankDbContext _context;

        public FraudDetectionService(BankDbContext context)
        {
            _context = context;
        }

        public FraudAlert? CheckFraud(
            int accountId,
            decimal amount,
            string transactionType)
        {
            DateTime now = DateTime.UtcNow;

            // Rule 1: Large transaction
            if (amount > 50000)
            {
                return CreateAlert(
                    accountId,
                    amount,
                    transactionType,
                    "Unusually large transaction",
                    80);
            }

            // Rule 2: Frequent outgoing transactions
            DateTime oneMinuteAgo = now.AddMinutes(-1);

            int recentTransactions = _context.Transactions
                .Count(t => t.AccountId == accountId &&
                    t.CreatedAt >= oneMinuteAgo &&
                    (t.TransactionType == "Withdrawal" ||
                     t.TransactionType == "Transfer Debit"));

            if (recentTransactions >= 5)
            {
                return CreateAlert(
                    accountId,
                    amount,
                    transactionType,
                    "Too many transactions in a short period",
                    70);
            }

            // Rule 3: Daily outgoing limit (UTC day)
            DateTime today = now.Date;

            decimal dailyAmount = _context.Transactions
                .Where(t => t.AccountId == accountId &&
                    t.CreatedAt >= today &&
                    (t.TransactionType == "Withdrawal" ||
                     t.TransactionType == "Transfer Debit"))
                .Sum(t => t.Amount);

            if (dailyAmount + amount > 100000)
            {
                return CreateAlert(
                    accountId,
                    amount,
                    transactionType,
                    "Daily transaction limit exceeded",
                    90);
            }

            return null;
        }

        private FraudAlert CreateAlert(
            int accountId,
            decimal amount,
            string transactionType,
            string reason,
            int riskScore)
        {
            FraudAlert alert = new FraudAlert();

            alert.AccountId = accountId;
            alert.Amount = amount;
            alert.TransactionType = transactionType;
            alert.Reason = reason;
            alert.RiskScore = riskScore;
            alert.Status = "Pending";

            _context.FraudAlerts.Add(alert);

            _context.SaveChanges();

            return alert;
        }
    }
}