using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Bankguard.API.Migrations
{
    /// <inheritdoc />
    public partial class AddFraudReview : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ReviewNote",
                table: "FraudAlerts",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ReviewedAt",
                table: "FraudAlerts",
                type: "datetime2",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ReviewNote",
                table: "FraudAlerts");

            migrationBuilder.DropColumn(
                name: "ReviewedAt",
                table: "FraudAlerts");
        }
    }
}
