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

// ─── Store DTOs ──────────────────────────────────────────
public class StoreDto
{
    [Required, MaxLength(10)] public string StoreNo      { get; set; } = "";
    public string? Description        { get; set; }
    public string? LocationName       { get; set; }
    public bool IsConsignmentStore    { get; set; }
    public bool IsActive              { get; set; } = true;
    public string? State              { get; set; }
    public string? Region             { get; set; }
    public string? District           { get; set; }
    public string? Address            { get; set; }
    public string? City               { get; set; }
    public string? StateCode          { get; set; }
    public string? ZipCode            { get; set; }
    public string? Country            { get; set; }
    public string? Phone              { get; set; }
    public string? Fax                { get; set; }
    public string? Email              { get; set; }
    public string? Website            { get; set; }
    public string? HandheldDeviceCostBasis  { get; set; }
    public int  MaximumPluNumber      { get; set; }
    public bool Treat7DigitUpcsAsPlus { get; set; }
    public int  NumberOfShiftsInADay  { get; set; } = 1;
    public string? EndOfDayCustomer       { get; set; }
    public string? MopForCustomerCharges  { get; set; }
    public string? MopForCashTransactions { get; set; }
    public string? GrossFuelSalesMetric   { get; set; }
    public DateTime? LastShiftOpenDate    { get; set; }
    public int LastShiftNumber            { get; set; }
    public string? CustomerChargesItem    { get; set; }
    public string? OverShortItem          { get; set; }
    public string? FuelDiscountItem       { get; set; }
    public string? StateSalesTax          { get; set; }
    public string? PosRegister1           { get; set; }
    public string? PosRegister2           { get; set; }
    public string? ReportDepartmentsAt    { get; set; }
    public string? AllowRegisterMarkUpsDown { get; set; }
    public string? RegisterEndOfDayDataEntry { get; set; }
    public bool ConsEnableCommission      { get; set; } = true;
    public bool ConsAllowNegativeCommission { get; set; }
    public string CommissionCalculationMethod { get; set; } = "M";
    public decimal ConsCentsPerGallonRate { get; set; }
    public string SettleCommissionPaymentsToDealers { get; set; } = "Daily";
    public string SettleFuelPaymentsToDealers       { get; set; } = "Daily";
    public string? ProcessPaymentsToDealersAsCommission { get; set; }
    public string? ProcessPaymentsToDealersAsFuel       { get; set; }
    public bool StopWhenCalculatedTankVarianceIsOutOfTolerance { get; set; }
    public decimal CalculatedTankVarianceTolerance { get; set; }
    public int?  AtmFundIdealBalance { get; set; }
    public bool  NoEffectOnDeposit   { get; set; }
    public bool NonLoyaltySponsorRollbackPpg  { get; set; }
    public bool LoyaltySponsorRollbackPpg     { get; set; }
    public bool ReimburseReceiptLevelDiscount { get; set; }
    public bool ReimburseLineItemDiscount     { get; set; }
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

// ─── Register DTO ────────────────────────────────────────
public class RegisterDto
{
    [Required] public int StoreId { get; set; }
    [Required, Range(1, 9)] public int RegisterNo { get; set; } = 1;
    [Required, MaxLength(30)] public string RegisterClass { get; set; } = "MANUAL";
    [MaxLength(100)] public string? Description { get; set; }
    public bool IsActive { get; set; } = true;

    [MaxLength(50)]  public string? IpAddress { get; set; }
    [MaxLength(20)]  public string? CommPort  { get; set; }
    public int? LineSpeed { get; set; }
    [MaxLength(1)]   public string? Parity    { get; set; }

    [MaxLength(500)] public string? RegisterPath { get; set; }
    [MaxLength(500)] public string? DcrPath      { get; set; }
    [MaxLength(500)] public string? OutboundPath { get; set; }

    [MaxLength(50)]  public string? PullType        { get; set; }
    [MaxLength(50)]  public string? PullTimePeriod  { get; set; }
    [MaxLength(50)]  public string? PullTimeSet     { get; set; }
    [MaxLength(20)]  public string? XmlVersion      { get; set; }
    [MaxLength(50)]  public string? WayneRegisterType { get; set; }
    [MaxLength(1)]   public string? UpdateSalesFrom { get; set; }
    [MaxLength(100)] public string? FileNamePattern { get; set; }
    public bool UsesThirdPartyInterfaceForXmlFiles { get; set; }

    public DateTime? LastPullAt { get; set; }
    [MaxLength(1000)] public string? Notes { get; set; }
}

// ─── TaxGroup DTO ────────────────────────────────────────
public class TaxGroupDto
{
    [Required, MaxLength(20)]  public string Code { get; set; } = "";
    [Required, MaxLength(100)] public string Name { get; set; } = "";
    public decimal Rate         { get; set; }
    public string? Description  { get; set; }
    public bool IsActive        { get; set; } = true;
}

// ─── FuelGrade DTO ───────────────────────────────────────
public class FuelGradeDto
{
    [Required, MaxLength(20)]  public string Code { get; set; } = "";
    [Required, MaxLength(100)] public string Name { get; set; } = "";
    public int? Octane          { get; set; }
    public decimal? PricePerGallon { get; set; }
    public string? Color        { get; set; }
    public string? Description  { get; set; }
    public bool IsActive        { get; set; } = true;
}

// ─── Department DTO ──────────────────────────────────────
public class DepartmentDto
{
    [Required, MaxLength(20)]  public string Code { get; set; } = "";
    [Required, MaxLength(100)] public string Name { get; set; } = "";
    public string? ReportingGroup { get; set; }
    public string? Description    { get; set; }
    public bool IsTaxable         { get; set; } = true;
    public bool IsActive          { get; set; } = true;
}

// ─── FamilyClass DTO ─────────────────────────────────────
public class FamilyClassDto
{
    [Required, MaxLength(20)] public string CodeType    { get; set; } = "Family";
    [Required, MaxLength(24)] public string UserValue   { get; set; } = "";
    [Required, MaxLength(30)] public string Description { get; set; } = "";
    public string? Comments { get; set; }
}
