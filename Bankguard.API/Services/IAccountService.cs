namespace Bankguard.API.Services
{
    public interface IAccountService
    {
        ServiceResult Deposit(int accountId, decimal amount);

        ServiceResult Withdraw(int accountId, decimal amount);

        ServiceResult Transfer(
            int senderAccountId,
            int receiverAccountId,
            decimal amount);
    }
}