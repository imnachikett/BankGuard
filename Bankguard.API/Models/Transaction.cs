namespace Bankguard.API.Models
{
    public class Transaction
    {
        public int Id { get; set; }

        public int AccountId { get; set; }

        public string TransactionType { get; set; } = "";

        public decimal Amount { get; set; }

        public decimal BalanceBefore { get; set; }

        public decimal BalanceAfter { get; set; }

        public string ReferenceNumber { get; set; } = "";

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public Account Account { get; set; } = null!;
    }
}