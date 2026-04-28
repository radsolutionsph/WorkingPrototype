using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/stores")]
public class StoresController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search)
    {
        var q = db.Stores.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(x => x.StoreNo.ToLower().Contains(s)
                           || (x.Description != null && x.Description.ToLower().Contains(s))
                           || (x.LocationName != null && x.LocationName.ToLower().Contains(s))
                           || (x.Region != null && x.Region.ToLower().Contains(s))
                           || (x.District != null && x.District.ToLower().Contains(s)));
        }
        return Ok(await q.OrderBy(x => x.StoreNo).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var store = await db.Stores.FindAsync(id);
        return store is null ? NotFound() : Ok(store);
    }

    [HttpPost]
    public async Task<IActionResult> Create(StoreDto dto)
    {
        var store = MapDto(new Store(), dto);
        store.CreatedAt = DateTime.UtcNow;
        store.UpdatedAt = DateTime.UtcNow;
        db.Stores.Add(store);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = store.Id }, store);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, StoreDto dto)
    {
        var store = await db.Stores.FindAsync(id);
        if (store is null) return NotFound();
        MapDto(store, dto);
        store.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(store);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var store = await db.Stores.FindAsync(id);
        if (store is null) return NotFound();
        db.Stores.Remove(store);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }

    private static Store MapDto(Store s, StoreDto d)
    {
        s.StoreNo      = d.StoreNo;
        s.Description  = d.Description;
        s.LocationName = d.LocationName;
        s.IsConsignmentStore = d.IsConsignmentStore;
        s.IsActive     = d.IsActive;
        s.State        = d.State;
        s.Region       = d.Region;
        s.District     = d.District;
        s.Address      = d.Address;
        s.City         = d.City;
        s.StateCode    = d.StateCode;
        s.ZipCode      = d.ZipCode;
        s.Country      = d.Country;
        s.Phone        = d.Phone;
        s.Fax          = d.Fax;
        s.Email        = d.Email;
        s.Website      = d.Website;
        s.HandheldDeviceCostBasis   = d.HandheldDeviceCostBasis;
        s.MaximumPluNumber          = d.MaximumPluNumber;
        s.Treat7DigitUpcsAsPlus     = d.Treat7DigitUpcsAsPlus;
        s.NumberOfShiftsInADay      = d.NumberOfShiftsInADay;
        s.EndOfDayCustomer          = d.EndOfDayCustomer;
        s.MopForCustomerCharges     = d.MopForCustomerCharges;
        s.MopForCashTransactions    = d.MopForCashTransactions;
        s.GrossFuelSalesMetric      = d.GrossFuelSalesMetric;
        s.LastShiftOpenDate         = d.LastShiftOpenDate;
        s.LastShiftNumber           = d.LastShiftNumber;
        s.CustomerChargesItem       = d.CustomerChargesItem;
        s.OverShortItem             = d.OverShortItem;
        s.FuelDiscountItem          = d.FuelDiscountItem;
        s.StateSalesTax             = d.StateSalesTax;
        s.PosRegister1              = d.PosRegister1;
        s.PosRegister2              = d.PosRegister2;
        s.ReportDepartmentsAt       = d.ReportDepartmentsAt;
        s.AllowRegisterMarkUpsDown  = d.AllowRegisterMarkUpsDown;
        s.RegisterEndOfDayDataEntry = d.RegisterEndOfDayDataEntry;
        s.ConsEnableCommission      = d.ConsEnableCommission;
        s.ConsAllowNegativeCommission = d.ConsAllowNegativeCommission;
        s.CommissionCalculationMethod = d.CommissionCalculationMethod;
        s.ConsCentsPerGallonRate    = d.ConsCentsPerGallonRate;
        s.SettleCommissionPaymentsToDealers = d.SettleCommissionPaymentsToDealers;
        s.SettleFuelPaymentsToDealers       = d.SettleFuelPaymentsToDealers;
        s.ProcessPaymentsToDealersAsCommission = d.ProcessPaymentsToDealersAsCommission;
        s.ProcessPaymentsToDealersAsFuel       = d.ProcessPaymentsToDealersAsFuel;
        s.StopWhenCalculatedTankVarianceIsOutOfTolerance = d.StopWhenCalculatedTankVarianceIsOutOfTolerance;
        s.CalculatedTankVarianceTolerance = d.CalculatedTankVarianceTolerance;
        s.AtmFundIdealBalance  = d.AtmFundIdealBalance;
        s.NoEffectOnDeposit    = d.NoEffectOnDeposit;
        s.NonLoyaltySponsorRollbackPpg  = d.NonLoyaltySponsorRollbackPpg;
        s.LoyaltySponsorRollbackPpg     = d.LoyaltySponsorRollbackPpg;
        s.ReimburseReceiptLevelDiscount = d.ReimburseReceiptLevelDiscount;
        s.ReimburseLineItemDiscount     = d.ReimburseLineItemDiscount;
        return s;
    }
}
