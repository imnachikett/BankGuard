using Microsoft.AspNetCore.Mvc;
using Bankguard.API.Data;
using Bankguard.API.Models;
using Bankguard.API.DTOs;
using Microsoft.AspNetCore.Authorization;

namespace Bankguard.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class FraudAlertController : ControllerBase
    {
        private readonly BankDbContext _context;

        public FraudAlertController(BankDbContext context)
        {
            _context = context;
        }

        // Get all fraud alerts
        [HttpGet]
        public IActionResult GetAllAlerts()
        {
            return Ok(_context.FraudAlerts
                .OrderByDescending(f => f.CreatedAt)
                .ToList());
        }

        // Get pending alerts
        [HttpGet("pending")]
        public IActionResult GetPendingAlerts()
        {
            var alerts = _context.FraudAlerts
                .Where(f => f.Status == "Pending")
                .OrderByDescending(f => f.CreatedAt)
                .ToList();

            return Ok(alerts);
        }

        // Get alert by ID
        [HttpGet("{id}")]
        public IActionResult GetAlertById(int id)
        {
            FraudAlert? alert =
                _context.FraudAlerts.Find(id);

            if (alert == null)
            {
                return NotFound("Alert not found");
            }

            return Ok(alert);
        }

        // Review fraud alert
        [HttpPut("{id}/review")]
        public IActionResult ReviewAlert(
            int id, ReviewAlertDTO dto)
        {
            FraudAlert? alert =
                _context.FraudAlerts.Find(id);

            if (alert == null)
            {
                return NotFound("Alert not found");
            }

            if (alert.Status != "Pending")
            {
                return BadRequest("Alert already reviewed");
            }

            if (dto.Status != "Confirmed" &&
                dto.Status != "Dismissed")
            {
                return BadRequest("Invalid review status");
            }

            if (string.IsNullOrWhiteSpace(dto.ReviewNote))
            {
                return BadRequest("Review note is required");
            }

            alert.Status = dto.Status;
            alert.ReviewNote = dto.ReviewNote;
            alert.ReviewedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return Ok(new
            {
                Message = "Alert reviewed successfully",
                alert.Id,
                alert.Status,
                alert.ReviewNote,
                alert.ReviewedAt
            });
        }
    }
}