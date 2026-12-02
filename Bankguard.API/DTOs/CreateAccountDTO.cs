namespace Bankguard.API.DTOs
{
    public class CreateAccountDTO
    {
        public int CustomerId { get; set; }

        public string AccountType { get; set; } = "";
    }
}