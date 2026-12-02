namespace Bankguard.API.Models
{
    public class Customer
    {
        public int Id { get; set;  }

        public string Name { get; set; } = "";
        public string Email { get; set; } = "";
        public string Phone { get; set; } = "";

        public bool IsActive { get; set; }  

        public DateTime CreateAt {  get; set; } = DateTime.Now;
    } 
}
