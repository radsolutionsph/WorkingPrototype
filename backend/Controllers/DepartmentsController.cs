using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/departments")]
public class DepartmentsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search)
    {
        var q = db.Departments.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(x => x.Code.ToLower().Contains(s)
                          || x.Name.ToLower().Contains(s)
                          || (x.ReportingGroup != null && x.ReportingGroup.ToLower().Contains(s)));
        }
        return Ok(await q.OrderBy(x => x.Code).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
        => (await db.Departments.FindAsync(id)) is { } x ? Ok(x) : NotFound();

    [HttpPost]
    public async Task<IActionResult> Create(DepartmentDto dto)
    {
        if (await db.Departments.AnyAsync(x => x.Code == dto.Code))
            return Conflict(new { message = $"Department with code '{dto.Code}' already exists." });
        var x = new Department
        {
            Code = dto.Code, Name = dto.Name,
            ReportingGroup = dto.ReportingGroup, Description = dto.Description,
            IsTaxable = dto.IsTaxable, IsActive = dto.IsActive,
        };
        db.Departments.Add(x);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = x.Id }, x);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, DepartmentDto dto)
    {
        var x = await db.Departments.FindAsync(id);
        if (x is null) return NotFound();
        if (x.Code != dto.Code && await db.Departments.AnyAsync(y => y.Code == dto.Code))
            return Conflict(new { message = $"Department with code '{dto.Code}' already exists." });
        x.Code = dto.Code; x.Name = dto.Name;
        x.ReportingGroup = dto.ReportingGroup; x.Description = dto.Description;
        x.IsTaxable = dto.IsTaxable; x.IsActive = dto.IsActive;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var x = await db.Departments.FindAsync(id);
        if (x is null) return NotFound();
        x.IsActive = !x.IsActive;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var x = await db.Departments.FindAsync(id);
        if (x is null) return NotFound();
        db.Departments.Remove(x);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
