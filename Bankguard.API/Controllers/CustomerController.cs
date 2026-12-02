using Bankguard.API.Data;
using Bankguard.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;



namespace Bankguard.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class CustomerController : ControllerBase
    {
        private readonly BankDbContext _context;

        // Constructor Dependency Injection
        public CustomerController(BankDbContext context)
        {
            _context = context;
        }

        // GET - All Customers
        [HttpGet]
        public IActionResult GetAllCustomers()
        {
            List<Customer> customers = _context.Customers.ToList();

            return Ok(customers);
        }

        // POST - Add Customer
        [HttpPost]
        public IActionResult AddCustomer(Customer customer)
        {
            _context.Customers.Add(customer);

            _context.SaveChanges();

            return Ok(customer);
        }

        // GET - Customer By ID
        [HttpGet("{id}")]
        public IActionResult GetCustomerById(int id)
        {
            Customer? customer = _context.Customers.Find(id);

            if (customer == null)
            {
                return NotFound("Customer not found");
            }

            return Ok(customer);
        }

        // PUT - Update Customer
        [HttpPut("{id}")]
        public IActionResult UpdateCustomer(
            int id, Customer updatedCustomer)
        {
            Customer? customer = _context.Customers.Find(id);

            if (customer == null)
            {
                return NotFound("Customer not found");
            }

            customer.Name = updatedCustomer.Name;
            customer.Email = updatedCustomer.Email;
            customer.Phone = updatedCustomer.Phone;

            _context.SaveChanges();

            return Ok(customer);
        }

        // DELETE - Delete Customer
        [HttpDelete("{id}")]
        public IActionResult DeleteCustomer(int id)
        {
            Customer? customer = _context.Customers.Find(id);

            if (customer == null)
            {
                return NotFound("Customer not found");
            }

            _context.Customers.Remove(customer);

            _context.SaveChanges();

            return Ok("Customer deleted successfully");
        }
    }
}