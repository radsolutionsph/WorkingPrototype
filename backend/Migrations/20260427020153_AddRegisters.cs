using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace WorkingPrototypeApi.Migrations
{
    /// <inheritdoc />
    public partial class AddRegisters : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "registers",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    store_id = table.Column<int>(type: "integer", nullable: false),
                    register_no = table.Column<int>(type: "integer", nullable: false),
                    register_class = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    description = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    ip_address = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    comm_port = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    line_speed = table.Column<int>(type: "integer", nullable: true),
                    parity = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: true),
                    register_path = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    dcr_path = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    outbound_path = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    pull_type = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    pull_time_period = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    pull_time_set = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    xml_version = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    wayne_register_type = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    update_sales_from = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: true),
                    file_name_pattern = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    uses_third_party_interface_for_xml_files = table.Column<bool>(type: "boolean", nullable: false),
                    last_pull_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_registers", x => x.id);
                    table.ForeignKey(
                        name: "fk_registers__stores_store_id",
                        column: x => x.store_id,
                        principalTable: "stores",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_registers_store_id_register_no",
                table: "registers",
                columns: new[] { "store_id", "register_no" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "registers");
        }
    }
}
