using System.ComponentModel.DataAnnotations;

namespace WorkingPrototypeApi.Models;

// ─── Product DTOs ────────────────────────────────────────
public class CreateProductDto
{
    [Required, MaxLength(50)]  public string Sku  { get; set; } = "";
    [Required, MaxLength(200)] public string Name { get; set; } = "";
    public string? Description { get; set; }
    public string Category     { get; set; } = "General";
    public string Unit         { get; set; } = "pcs";
    public decimal CostPrice   { get; set; }
    public decimal SellPrice   { get; set; }
    public int Quantity        { get; set; }
    public int ReorderLevel    { get; set; } = 10;
}

public class UpdateProductDto
{
    [MaxLength(200)] public string? Name        { get; set; }
    public string? Description                  { get; set; }
    public string? Category                     { get; set; }
    public string? Unit                         { get; set; }
    public decimal? CostPrice                   { get; set; }
    public decimal? SellPrice                   { get; set; }
    public int? Quantity                        { get; set; }
    public int? ReorderLevel                    { get; set; }
}

// ─── Customer DTOs ───────────────────────────────────────
public class CreateCustomerDto
{
    [Required, MaxLength(200)] public string Name { get; set; } = "";
    public string? Email   { get; set; }
    public string? Phone   { get; set; }
    public string? Address { get; set; }
    public string? City    { get; set; }
    public string? Country { get; set; }
    public string? TaxId   { get; set; }
    public string? Notes   { get; set; }
}

// ─── Invoice DTOs ────────────────────────────────────────
public class CreateInvoiceDto
{
    [Required] public int CustomerId     { get; set; }
    public decimal TaxRate               { get; set; } = 12;
    public string? Notes                 { get; set; }
    public string? DueDate               { get; set; }
    [Required] public List<CreateInvoiceItemDto> Items { get; set; } = new();
}

public class CreateInvoiceItemDto
{
    [Required] public int ProductId { get; set; }
    public int Quantity             { get; set; } = 1;
    public decimal? UnitPrice       { get; set; }
}

public class UpdateStatusDto
{
    [Required] public string Status { get; set; } = "";
}

// ─── Stock DTOs ──────────────────────────────────────────
public class CreateStockMovementDto
{
    [Required] public int ProductId    { get; set; }
    [Required] public string Type      { get; set; } = "in";
    [Required] public int Quantity     { get; set; }
    public string? Reason              { get; set; }
    public string? Reference           { get; set; }
}

// ─── Supplier DTOs ───────────────────────────────────────
public class CreateSupplierDto
{
    [Required, MaxLength(200)] public string Name { get; set; } = "";
    public string? Email         { get; set; }
    public string? Phone         { get; set; }
    public string? Address       { get; set; }
    public string? City          { get; set; }
    public string? Country       { get; set; }
    public string? ContactPerson { get; set; }
    public string? TaxId         { get; set; }
    public string? Notes         { get; set; }
}

// ─── Purchase Order DTOs ─────────────────────────────────
public class CreatePurchaseOrderDto
{
    [Required] public int SupplierId { get; set; }
    public string? Notes             { get; set; }
    public string? ExpectedDate      { get; set; }
    public decimal TaxRate           { get; set; } = 0;
    [Required] public List<CreatePurchaseOrderItemDto> Items { get; set; } = new();
}

public class CreatePurchaseOrderItemDto
{
    [Required] public int ProductId { get; set; }
    public int Quantity              { get; set; } = 1;
    public decimal UnitCost          { get; set; }
}

public class ReceivePurchaseOrderDto
{
    public List<ReceiveItemDto> Items { get; set; } = new();
}

public class ReceiveItemDto
{
    public int ItemId       { get; set; }
    public int ReceivedQty  { get; set; }
}

// ─── Expense DTOs ────────────────────────────────────────
public class CreateExpenseDto
{
    [Required, MaxLength(100)] public string Category    { get; set; } = "";
    [Required, MaxLength(500)] public string Description { get; set; } = "";
    public decimal Amount         { get; set; }
    public string? Date           { get; set; }
    public string? Reference      { get; set; }
    public string? Vendor         { get; set; }
    public string PaymentMethod   { get; set; } = "cash";
}

// ─── AppUser DTOs ────────────────────────────────────────
public class CreateAppUserDto
{
    [Required, MaxLength(200)] public string Name     { get; set; } = "";
    [Required, MaxLength(200)] public string Email    { get; set; } = "";
    [Required, MaxLength(100)] public string Username { get; set; } = "";
    [MaxLength(200)] public string? Password          { get; set; }
    public string Role        { get; set; } = "staff";
    public string? Department { get; set; }
    public string? Phone      { get; set; }
}

// ─── Auth DTOs ────────────────────────────────────────────
public class LoginDto
{
    [Required, MaxLength(100)] public string Username { get; set; } = "";
    [Required, MaxLength(200)] public string Password { get; set; } = "";
}

public class ChangePasswordDto
{
    [Required] public string CurrentPassword { get; set; } = "";
    [Required, MinLength(4)] public string NewPassword { get; set; } = "";
}
