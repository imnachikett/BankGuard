namespace Bankguard.API.DTOs
{
    public class TransferDTO
    {
        public int SenderAccountId { get; set; }

        public int ReceiverAccountId { get; set; }

        public decimal Amount { get; set; }
    }
}