using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/fuel-grades")]
public class FuelGradesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search)
    {
        var q = db.FuelGrades.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(x => x.Code.ToLower().Contains(s)
                          || x.Name.ToLower().Contains(s));
        }
        return Ok(await q.OrderBy(x => x.Code).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
        => (await db.FuelGrades.FindAsync(id)) is { } x ? Ok(x) : NotFound();

    [HttpPost]
    public async Task<IActionResult> Create(FuelGradeDto dto)
    {
        if (await db.FuelGrades.AnyAsync(x => x.Code == dto.Code))
            return Conflict(new { message = $"Fuel grade with code '{dto.Code}' already exists." });
        var x = new FuelGrade
        {
            Code = dto.Code, Name = dto.Name, Octane = dto.Octane,
            PricePerGallon = dto.PricePerGallon, Color = dto.Color,
            Description = dto.Description, IsActive = dto.IsActive,
        };
        db.FuelGrades.Add(x);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = x.Id }, x);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, FuelGradeDto dto)
    {
        var x = await db.FuelGrades.FindAsync(id);
        if (x is null) return NotFound();
        if (x.Code != dto.Code && await db.FuelGrades.AnyAsync(y => y.Code == dto.Code))
            return Conflict(new { message = $"Fuel grade with code '{dto.Code}' already exists." });
        x.Code = dto.Code; x.Name = dto.Name; x.Octane = dto.Octane;
        x.PricePerGallon = dto.PricePerGallon; x.Color = dto.Color;
        x.Description = dto.Description; x.IsActive = dto.IsActive;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var x = await db.FuelGrades.FindAsync(id);
        if (x is null) return NotFound();
        x.IsActive = !x.IsActive;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var x = await db.FuelGrades.FindAsync(id);
        if (x is null) return NotFound();
        db.FuelGrades.Remove(x);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
