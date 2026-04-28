using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/family-class")]
public class FamilyClassController(AppDbContext db) : ControllerBase
{
    private static readonly string[] AllowedTypes = ["Family", "Class", "Subclass"];

    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? codeType, [FromQuery] string? search)
    {
        var q = db.FamilyClasses.AsQueryable();
        if (!string.IsNullOrEmpty(codeType)) q = q.Where(x => x.CodeType == codeType);
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(x => x.UserValue.ToLower().Contains(s)
                          || x.Description.ToLower().Contains(s)
                          || (x.Comments != null && x.Comments.ToLower().Contains(s)));
        }
        return Ok(await q.OrderBy(x => x.CodeType).ThenBy(x => x.UserValue).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
        => (await db.FamilyClasses.FindAsync(id)) is { } x ? Ok(x) : NotFound();

    [HttpGet("types")]
    public IActionResult Types() => Ok(AllowedTypes);

    [HttpPost]
    public async Task<IActionResult> Create(FamilyClassDto dto)
    {
        if (!AllowedTypes.Contains(dto.CodeType))
            return BadRequest(new { message = $"CodeType must be one of: {string.Join(", ", AllowedTypes)}." });
        if (await db.FamilyClasses.AnyAsync(x => x.CodeType == dto.CodeType && x.UserValue == dto.UserValue))
            return Conflict(new { message = $"{dto.CodeType} with value '{dto.UserValue}' already exists." });
        var x = new FamilyClass
        {
            CodeType = dto.CodeType, UserValue = dto.UserValue,
            Description = dto.Description, Comments = dto.Comments,
        };
        db.FamilyClasses.Add(x);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = x.Id }, x);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, FamilyClassDto dto)
    {
        var x = await db.FamilyClasses.FindAsync(id);
        if (x is null) return NotFound();
        if (!AllowedTypes.Contains(dto.CodeType))
            return BadRequest(new { message = $"CodeType must be one of: {string.Join(", ", AllowedTypes)}." });
        if ((x.CodeType != dto.CodeType || x.UserValue != dto.UserValue)
            && await db.FamilyClasses.AnyAsync(y => y.CodeType == dto.CodeType && y.UserValue == dto.UserValue))
            return Conflict(new { message = $"{dto.CodeType} with value '{dto.UserValue}' already exists." });
        x.CodeType = dto.CodeType; x.UserValue = dto.UserValue;
        x.Description = dto.Description; x.Comments = dto.Comments;
        x.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(x);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var x = await db.FamilyClasses.FindAsync(id);
        if (x is null) return NotFound();
        db.FamilyClasses.Remove(x);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
