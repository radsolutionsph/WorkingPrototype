using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/tax-groups")]
public class TaxGroupsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search)
    {
        var q = db.TaxGroups.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(x => x.Code.ToLower().Contains(s)
                          || x.Name.ToLower().Contains(s)
                          || (x.Description != null && x.Description.ToLower().Contains(s)));
        }
        return Ok(await q.OrderBy(x => x.Code).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
        => (await db.TaxGroups.FindAsync(id)) is { } x ? Ok(x) : NotFound();

    [HttpPost]
    public async Task<IActionResult> Create(TaxGroupDto dto)
    {
        if (await db.TaxGroups.AnyAsync(x => x.Code == dto.Code))
            return Conflict(new { message = $"Tax group with code '{dto.Code}' already exists." });
        var x = new TaxGroup
        {
            Code = dto.Code, Name = dto.Name, Rate = dto.Rate,
            Description = dto.Description, IsActive = dto.IsActive,
        };
        db.TaxGroups.Add(x);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = x.Id }, x);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, TaxGroupDto dto)
    {
        var x = await db.TaxGroups.FindAsync(id);
        if (x is null) return NotFound();
        if (x.Code != dto.Code && await db.TaxGroups.AnyAsync(y => y.Code == dto.Code))
            return Conflict(new { message = $"Tax group with code '{dto.Code}' already exists." });
        x.Code = dto.Code; x.Name = dto.Name; x.Rate = dto.Rate;
        x.Description = dto.Description; x.IsActive = dto.IsActive;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var x = await db.TaxGroups.FindAsync(id);
        if (x is null) return NotFound();
        x.IsActive = !x.IsActive;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var x = await db.TaxGroups.FindAsync(id);
        if (x is null) return NotFound();
        db.TaxGroups.Remove(x);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
