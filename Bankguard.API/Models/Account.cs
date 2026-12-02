using System.ComponentModel.DataAnnotations;
namespace Bankguard.API.Models

{
    public class Account
    {
        public int Id { get; set; }

        public int CustomerId { get; set; }

        public string AccountNumber { get; set; } = "";

        public string AccountType { get; set; } = "";

        public decimal Balance { get; set; } = 0;

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public Customer Customer { get; set; } = null!;

        [Timestamp]
        public byte[] RowVersion { get; set; } = null!;
    }
}