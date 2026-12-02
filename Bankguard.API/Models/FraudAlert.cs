namespace Bankguard.API.Models
{
    public class FraudAlert
    {
        public int Id { get; set; }

        public int AccountId { get; set; }

        public string TransactionType { get; set; } = "";

        public decimal Amount { get; set; }

        public string Reason { get; set; } = "";

        public int RiskScore { get; set; }

        public string Status { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public Account Account { get; set; } = null!;
        public DateTime? ReviewedAt { get; set; }

        public string? ReviewNote { get; set; }
    }
}