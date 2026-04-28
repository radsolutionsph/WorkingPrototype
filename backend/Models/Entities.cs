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

// ─── Store ────────────────────────────────────────────────
public class Store
{
    public int Id { get; set; }

    // Details
    [Required, MaxLength(10)] public string StoreNo      { get; set; } = string.Empty;
    [MaxLength(30)]           public string? Description { get; set; }
    [MaxLength(200)]          public string? LocationName { get; set; }
    public bool IsConsignmentStore { get; set; }
    public bool IsActive { get; set; } = true;
    [MaxLength(500)] public string? State    { get; set; }
    [MaxLength(500)] public string? Region   { get; set; }
    [MaxLength(500)] public string? District { get; set; }
    [MaxLength(500)] public string? Address  { get; set; }
    [MaxLength(100)] public string? City     { get; set; }
    [MaxLength(2)]   public string? StateCode { get; set; }
    [MaxLength(20)]  public string? ZipCode  { get; set; }
    [MaxLength(100)] public string? Country  { get; set; }
    [MaxLength(13)]  public string? Phone    { get; set; }
    [MaxLength(20)]  public string? Fax      { get; set; }
    [MaxLength(65)]  public string? Email    { get; set; }
    [MaxLength(65)]  public string? Website  { get; set; }

    // Setup
    [MaxLength(100)] public string? HandheldDeviceCostBasis  { get; set; }
    public int  MaximumPluNumber      { get; set; }
    public bool Treat7DigitUpcsAsPlus { get; set; }
    public int  NumberOfShiftsInADay  { get; set; } = 1;
    [MaxLength(200)] public string? EndOfDayCustomer      { get; set; }
    [MaxLength(200)] public string? MopForCustomerCharges { get; set; }
    [MaxLength(200)] public string? MopForCashTransactions { get; set; }
    [MaxLength(100)] public string? GrossFuelSalesMetric  { get; set; }
    public DateTime? LastShiftOpenDate { get; set; }
    public int LastShiftNumber { get; set; }
    [MaxLength(200)] public string? CustomerChargesItem { get; set; }
    [MaxLength(200)] public string? OverShortItem       { get; set; }
    [MaxLength(200)] public string? FuelDiscountItem    { get; set; }
    [MaxLength(200)] public string? StateSalesTax       { get; set; }

    // Register
    [MaxLength(200)] public string? PosRegister1           { get; set; }
    [MaxLength(200)] public string? PosRegister2           { get; set; }
    [MaxLength(100)] public string? ReportDepartmentsAt    { get; set; }
    [MaxLength(100)] public string? AllowRegisterMarkUpsDown { get; set; }
    [MaxLength(100)] public string? RegisterEndOfDayDataEntry { get; set; }

    // Consignment/Commission (from tblSTStore schema)
    public bool ConsEnableCommission      { get; set; } = true;
    public bool ConsAllowNegativeCommission { get; set; }
    [MaxLength(1)] public string CommissionCalculationMethod { get; set; } = "M";
    [Column(TypeName = "decimal(18,6)")] public decimal ConsCentsPerGallonRate { get; set; }
    [MaxLength(50)] public string SettleCommissionPaymentsToDealers { get; set; } = "Daily";
    [MaxLength(50)] public string SettleFuelPaymentsToDealers       { get; set; } = "Daily";
    [MaxLength(50)] public string? ProcessPaymentsToDealersAsCommission { get; set; }
    [MaxLength(50)] public string? ProcessPaymentsToDealersAsFuel       { get; set; }
    [MaxLength(50)] public string? ScheduleEveryCommissionWeekly  { get; set; }
    [MaxLength(50)] public string? ScheduleEveryCommissionMonthly { get; set; }
    [MaxLength(50)] public string? ScheduleEveryFuelWeekly  { get; set; }
    [MaxLength(50)] public string? ScheduleEveryFuelMonthly { get; set; }

    // Tank / ATM
    public bool StopWhenCalculatedTankVarianceIsOutOfTolerance { get; set; }
    [Column(TypeName = "decimal(18,6)")] public decimal CalculatedTankVarianceTolerance { get; set; }
    public int?  AtmFundIdealBalance { get; set; }
    public bool  NoEffectOnDeposit   { get; set; }

    // Loyalty / PPG
    public bool NonLoyaltySponsorRollbackPpg  { get; set; }
    public bool LoyaltySponsorRollbackPpg     { get; set; }
    public bool ReimburseReceiptLevelDiscount { get; set; }
    public bool ReimburseLineItemDiscount     { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Register> Registers { get; set; } = new List<Register>();
}

// ─── Register (POS terminal) ─────────────────────────────
public class Register
{
    public int Id { get; set; }

    public int StoreId { get; set; }
    public Store Store { get; set; } = null!;

    public int RegisterNo { get; set; } = 1;                       // 1 or 2
    [Required, MaxLength(30)] public string RegisterClass { get; set; } = "MANUAL";
    [MaxLength(100)] public string? Description { get; set; }
    public bool IsActive { get; set; } = true;

    // Network / comms
    [MaxLength(50)]  public string? IpAddress { get; set; }
    [MaxLength(20)]  public string? CommPort  { get; set; }
    public int? LineSpeed { get; set; }                            // baud
    [MaxLength(1)]   public string? Parity    { get; set; }        // E / O / N

    // File paths
    [MaxLength(500)] public string? RegisterPath { get; set; }
    [MaxLength(500)] public string? DcrPath      { get; set; }
    [MaxLength(500)] public string? OutboundPath { get; set; }

    // Pull / vendor settings
    [MaxLength(50)]  public string? PullType         { get; set; }
    [MaxLength(50)]  public string? PullTimePeriod   { get; set; }
    [MaxLength(50)]  public string? PullTimeSet      { get; set; }
    [MaxLength(20)]  public string? XmlVersion       { get; set; }
    [MaxLength(50)]  public string? WayneRegisterType { get; set; }
    [MaxLength(1)]   public string? UpdateSalesFrom  { get; set; }  // D / G
    [MaxLength(100)] public string? FileNamePattern  { get; set; }
    public bool UsesThirdPartyInterfaceForXmlFiles { get; set; }

    public DateTime? LastPullAt { get; set; }
    [MaxLength(1000)] public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

// ─── TaxGroup ────────────────────────────────────────────
public class TaxGroup
{
    public int Id { get; set; }
    [Required, MaxLength(20)]  public string Code { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Name { get; set; } = string.Empty;
    [Column(TypeName = "decimal(6,3)")] public decimal Rate { get; set; }
    [MaxLength(500)] public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

// ─── FuelGrade ───────────────────────────────────────────
public class FuelGrade
{
    public int Id { get; set; }
    [Required, MaxLength(20)]  public string Code { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Name { get; set; } = string.Empty;
    public int? Octane { get; set; }
    [Column(TypeName = "decimal(10,4)")] public decimal? PricePerGallon { get; set; }
    [MaxLength(20)]  public string? Color { get; set; }
    [MaxLength(500)] public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

// ─── Department ──────────────────────────────────────────
public class Department
{
    public int Id { get; set; }
    [Required, MaxLength(20)]  public string Code { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Name { get; set; } = string.Empty;
    [MaxLength(100)] public string? ReportingGroup { get; set; }
    [MaxLength(500)] public string? Description { get; set; }
    public bool IsTaxable { get; set; } = true;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

// ─── FamilyClass ─────────────────────────────────────────
public class FamilyClass
{
    public int Id { get; set; }
    [Required, MaxLength(20)] public string CodeType  { get; set; } = "Family";
    [Required, MaxLength(24)] public string UserValue { get; set; } = string.Empty;
    [Required, MaxLength(30)] public string Description { get; set; } = string.Empty;
    [MaxLength(90)] public string? Comments { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
