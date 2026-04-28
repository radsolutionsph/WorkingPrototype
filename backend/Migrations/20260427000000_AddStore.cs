using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace WorkingPrototypeApi.Migrations
{
    /// <inheritdoc />
    public partial class AddStore : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "stores",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    store_no = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    description = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    location_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    is_consignment_store = table.Column<bool>(type: "boolean", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    state = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    region = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    district = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    address = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    city = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    state_code = table.Column<string>(type: "character varying(2)", maxLength: 2, nullable: true),
                    zip_code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    country = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    phone = table.Column<string>(type: "character varying(13)", maxLength: 13, nullable: true),
                    fax = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    email = table.Column<string>(type: "character varying(65)", maxLength: 65, nullable: true),
                    website = table.Column<string>(type: "character varying(65)", maxLength: 65, nullable: true),
                    handheld_device_cost_basis = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    maximum_plu_number = table.Column<int>(type: "integer", nullable: false),
                    treat7_digit_upcs_as_plus = table.Column<bool>(type: "boolean", nullable: false),
                    number_of_shifts_in_aday = table.Column<int>(type: "integer", nullable: false),
                    end_of_day_customer = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    mop_for_customer_charges = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    mop_for_cash_transactions = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    gross_fuel_sales_metric = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    last_shift_open_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    last_shift_number = table.Column<int>(type: "integer", nullable: false),
                    customer_charges_item = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    over_short_item = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    fuel_discount_item = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    state_sales_tax = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    pos_register1 = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    pos_register2 = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    report_departments_at = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    allow_register_mark_ups_down = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    register_end_of_day_data_entry = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    cons_enable_commission = table.Column<bool>(type: "boolean", nullable: false),
                    cons_allow_negative_commission = table.Column<bool>(type: "boolean", nullable: false),
                    commission_calculation_method = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: false),
                    cons_cents_per_gallon_rate = table.Column<decimal>(type: "numeric(18,6)", nullable: false),
                    settle_commission_payments_to_dealers = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    settle_fuel_payments_to_dealers = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    process_payments_to_dealers_as_commission = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    process_payments_to_dealers_as_fuel = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    schedule_every_commission_weekly = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    schedule_every_commission_monthly = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    schedule_every_fuel_weekly = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    schedule_every_fuel_monthly = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    stop_when_calculated_tank_variance_is_out_of_tolerance = table.Column<bool>(type: "boolean", nullable: false),
                    calculated_tank_variance_tolerance = table.Column<decimal>(type: "numeric(18,6)", nullable: false),
                    atm_fund_ideal_balance = table.Column<int>(type: "integer", nullable: true),
                    no_effect_on_deposit = table.Column<bool>(type: "boolean", nullable: false),
                    non_loyalty_sponsor_rollback_ppg = table.Column<bool>(type: "boolean", nullable: false),
                    loyalty_sponsor_rollback_ppg = table.Column<bool>(type: "boolean", nullable: false),
                    reimburse_receipt_level_discount = table.Column<bool>(type: "boolean", nullable: false),
                    reimburse_line_item_discount = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stores", x => x.id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "stores");
        }
    }
}
