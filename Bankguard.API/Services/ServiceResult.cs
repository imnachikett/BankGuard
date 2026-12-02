namespace Bankguard.API.Services
{
    public class ServiceResult
    {
        public bool Success { get; set; }

        public string Message { get; set; } = "";

        public int StatusCode { get; set; }

        public object? Data { get; set; }
    }
}