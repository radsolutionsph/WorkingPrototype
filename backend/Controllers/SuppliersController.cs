using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/suppliers")]
public class SuppliersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search)
    {
        var q = db.Suppliers.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(x => x.Name.ToLower().Contains(s)
                           || (x.Email != null && x.Email.ToLower().Contains(s))
                           || (x.City  != null && x.City.ToLower().Contains(s)));
        }
        return Ok(await q.OrderBy(x => x.Name).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var s = await db.Suppliers.Include(x => x.PurchaseOrders).FirstOrDefaultAsync(x => x.Id == id);
        return s is null ? NotFound() : Ok(s);
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreateSupplierDto dto)
    {
        var supplier = new Supplier
        {
            Name = dto.Name, Email = dto.Email, Phone = dto.Phone,
            Address = dto.Address, City = dto.City,
            Country = dto.Country ?? "Philippines",
            ContactPerson = dto.ContactPerson, TaxId = dto.TaxId, Notes = dto.Notes,
        };
        db.Suppliers.Add(supplier);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = supplier.Id }, supplier);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CreateSupplierDto dto)
    {
        var supplier = await db.Suppliers.FindAsync(id);
        if (supplier is null) return NotFound();
        supplier.Name = dto.Name; supplier.Email = dto.Email; supplier.Phone = dto.Phone;
        supplier.Address = dto.Address; supplier.City = dto.City;
        supplier.Country = dto.Country ?? supplier.Country;
        supplier.ContactPerson = dto.ContactPerson; supplier.TaxId = dto.TaxId; supplier.Notes = dto.Notes;
        await db.SaveChangesAsync();
        return Ok(supplier);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var supplier = await db.Suppliers.FindAsync(id);
        if (supplier is null) return NotFound();
        supplier.IsActive = !supplier.IsActive;
        await db.SaveChangesAsync();
        return Ok(supplier);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var supplier = await db.Suppliers.FindAsync(id);
        if (supplier is null) return NotFound();
        db.Suppliers.Remove(supplier);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
