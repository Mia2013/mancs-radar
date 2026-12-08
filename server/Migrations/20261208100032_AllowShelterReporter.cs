using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace mancs_radar_server.Migrations
{
    /// <inheritdoc />
    public partial class AllowShelterReporter : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Dogs_Reporter",
                table: "Dogs");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Dogs_Reporter",
                table: "Dogs",
                sql: "[ReporterUserId] IS NULL OR [ReporterShelterId] IS NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Dogs_Reporter",
                table: "Dogs");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Dogs_Reporter",
                table: "Dogs",
                sql: "([ReporterUserId] IS NOT NULL AND [ReporterShelterId] IS NULL) OR ([ReporterUserId] IS NULL AND [ReporterShelterId] IS NULL)");
        }
    }
}
