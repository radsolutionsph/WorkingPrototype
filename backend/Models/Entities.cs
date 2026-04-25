using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WorkingPrototypeApi.Models;

// ─── Product ─────────────────────────────────────────────
public class Product
{
    public int Id { get; set; }
    [Required, MaxLength(50)]  public string Sku { get; set; } = string.Empty;
    [Required, MaxLength(200)] public string Name { get; set; } = string.Empty;
    [MaxLength(1000)] public string? Description { get; set; }
    [MaxLength(100)]  public string Category { get; set; } = "General";
    [MaxLength(20)]   public string Unit { get; set; } = "pcs";
    [Column(TypeName = "decimal(18,2)")] public decimal CostPrice { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal SellPrice { get; set; }
    public int Quantity { get; set; }
    public int ReorderLevel { get; set; } = 10;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<InvoiceItem>       InvoiceItems       { get; set; } = new List<InvoiceItem>();
    public ICollection<StockMovement>     StockMovements     { get; set; } = new List<StockMovement>();
    public ICollection<PurchaseOrderItem> PurchaseOrderItems { get; set; } = new List<PurchaseOrderItem>();
}

// ─── Customer ────────────────────────────────────────────
public class Customer
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Name { get; set; } = string.Empty;
    [MaxLength(200)] public string? Email   { get; set; }
    [MaxLength(50)]  public string? Phone   { get; set; }
    [MaxLength(500)] public string? Address { get; set; }
    [MaxLength(100)] public string? City    { get; set; }
    [MaxLength(100)] public string Country  { get; set; } = "Philippines";
    [MaxLength(50)]  public string? TaxId   { get; set; }
    [MaxLength(1000)] public string? Notes  { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}

// ─── Invoice ─────────────────────────────────────────────
public class Invoice
{
    public int Id { get; set; }
    [Required, MaxLength(20)] public string InvoiceNumber { get; set; } = string.Empty;
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    [Column(TypeName = "decimal(18,2)")] public decimal Subtotal  { get; set; }
    [Column(TypeName = "decimal(5,2)")]  public decimal TaxRate   { get; set; } = 12;
    [Column(TypeName = "decimal(18,2)")] public decimal TaxAmount { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal Total     { get; set; }
    [MaxLength(20)] public string Status { get; set; } = "draft";
    public DateOnly  IssueDate { get; set; }
    public DateOnly  DueDate   { get; set; }
    public DateOnly? PaidDate  { get; set; }
    [MaxLength(1000)] public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
}

// ─── InvoiceItem ─────────────────────────────────────────
public class InvoiceItem
{
    public int Id { get; set; }
    public int InvoiceId { get; set; }
    public Invoice Invoice { get; set; } = null!;
    public int ProductId  { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; } = 1;
    [Column(TypeName = "decimal(18,2)")] public decimal UnitPrice { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal Total     { get; set; }
}

// ─── StockMovement ───────────────────────────────────────
public class StockMovement
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    [Required, MaxLength(20)] public string Type { get; set; } = "in";
    public int Quantity { get; set; }
    [MaxLength(500)] public string? Reason    { get; set; }
    [MaxLength(100)] public string? Reference { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ─── Supplier ────────────────────────────────────────────
public class Supplier
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Name { get; set; } = string.Empty;
    [MaxLength(200)] public string? Email         { get; set; }
    [MaxLength(50)]  public string? Phone         { get; set; }
    [MaxLength(500)] public string? Address       { get; set; }
    [MaxLength(100)] public string? City          { get; set; }
    [MaxLength(100)] public string Country        { get; set; } = "Philippines";
    [MaxLength(200)] public string? ContactPerson { get; set; }
    [MaxLength(50)]  public string? TaxId         { get; set; }
    [MaxLength(1000)] public string? Notes        { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<PurchaseOrder> PurchaseOrders { get; set; } = new List<PurchaseOrder>();
}

// ─── PurchaseOrder ───────────────────────────────────────
public class PurchaseOrder
{
    public int Id { get; set; }
    [Required, MaxLength(20)] public string PoNumber { get; set; } = string.Empty;
    public int SupplierId { get; set; }
    public Supplier Supplier { get; set; } = null!;
    [MaxLength(20)] public string Status { get; set; } = "draft";
    [Column(TypeName = "decimal(18,2)")] public decimal Subtotal  { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal TaxAmount { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal Total     { get; set; }
    public DateOnly  OrderDate    { get; set; }
    public DateOnly? ExpectedDate { get; set; }
    public DateOnly? ReceivedDate { get; set; }
    [MaxLength(1000)] public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<PurchaseOrderItem> Items { get; set; } = new List<PurchaseOrderItem>();
}

// ─── PurchaseOrderItem ───────────────────────────────────
public class PurchaseOrderItem
{
    public int Id { get; set; }
    public int PurchaseOrderId { get; set; }
    public PurchaseOrder PurchaseOrder { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity    { get; set; } = 1;
    public int ReceivedQty { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal UnitCost { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal Total    { get; set; }
}

// ─── Expense ─────────────────────────────────────────────
public class Expense
{
    public int Id { get; set; }
    [Required, MaxLength(100)] public string Category    { get; set; } = string.Empty;
    [Required, MaxLength(500)] public string Description { get; set; } = string.Empty;
    [Column(TypeName = "decimal(18,2)")] public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    [MaxLength(100)] public string? Reference     { get; set; }
    [MaxLength(200)] public string? Vendor        { get; set; }
    [MaxLength(50)]  public string PaymentMethod  { get; set; } = "cash";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ─── AppUser ──────────────────────────────────────────────
public class AppUser
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Name  { get; set; } = string.Empty;
    [Required, MaxLength(200)] public string Email { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Username     { get; set; } = string.Empty;
    [Required, MaxLength(200)] public string PasswordHash { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string PasswordSalt { get; set; } = string.Empty;
    [MaxLength(50)]  public string Role        { get; set; } = "staff";
    [MaxLength(100)] public string? Department { get; set; }
    [MaxLength(50)]  public string? Phone      { get; set; }
    public bool IsActive { get; set; } = true;
    public int FailedLoginAttempts { get; set; }
    public DateTime? LockedUntil   { get; set; }
    public DateTime? LastLogin     { get; set; }
    public DateTime CreatedAt      { get; set; } = DateTime.UtcNow;
    public ICollection<UserSession> Sessions { get; set; } = new List<UserSession>();
}

// ─── UserSession ──────────────────────────────────────────
public class UserSession
{
    public int Id { get; set; }
    [Required, MaxLength(100)] public string TokenHash { get; set; } = string.Empty;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public DateTime ExpiresAt  { get; set; }
    public DateTime CreatedAt  { get; set; } = DateTime.UtcNow;
    [MaxLength(50)]  public string? IpAddress { get; set; }
    [MaxLength(500)] public string? UserAgent { get; set; }
}
