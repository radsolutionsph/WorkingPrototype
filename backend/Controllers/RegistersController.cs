using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/registers")]
public class RegistersController(AppDbContext db) : ControllerBase
{
    private static readonly string[] AllowedClasses =
    [
        "RUBY", "SAPPHIRE/COMMANDER", "GASSBOY", "WAYNE", "PASSPORT",
        "PALM", "NUCLEUS", "RADIANT", "COMDATA", "MANUAL",
    ];

    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search, [FromQuery] int? storeId, [FromQuery] string? registerClass)
    {
        var q = db.Registers.Include(r => r.Store).AsQueryable();
        if (storeId.HasValue) q = q.Where(r => r.StoreId == storeId.Value);
        if (!string.IsNullOrEmpty(registerClass)) q = q.Where(r => r.RegisterClass == registerClass);
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(r => r.Store.StoreNo.ToLower().Contains(s)
                          || (r.Description != null && r.Description.ToLower().Contains(s))
                          || r.RegisterClass.ToLower().Contains(s)
                          || (r.IpAddress != null && r.IpAddress.ToLower().Contains(s)));
        }
        var rows = await q.OrderBy(r => r.Store.StoreNo).ThenBy(r => r.RegisterNo)
            .Select(r => new
            {
                r.Id, r.StoreId, r.RegisterNo, r.RegisterClass, r.Description,
                r.IsActive, r.IpAddress, r.CommPort, r.LineSpeed, r.Parity,
                r.RegisterPath, r.DcrPath, r.OutboundPath,
                r.PullType, r.PullTimePeriod, r.PullTimeSet, r.XmlVersion,
                r.WayneRegisterType, r.UpdateSalesFrom, r.FileNamePattern,
                r.UsesThirdPartyInterfaceForXmlFiles, r.LastPullAt, r.Notes,
                r.CreatedAt, r.UpdatedAt,
                StoreNo = r.Store.StoreNo,
                StoreDescription = r.Store.Description,
            })
            .ToListAsync();
        return Ok(rows);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var r = await db.Registers.Include(x => x.Store).FirstOrDefaultAsync(x => x.Id == id);
        return r is null ? NotFound() : Ok(r);
    }

    [HttpGet("classes")]
    public IActionResult Classes() => Ok(AllowedClasses);

    [HttpPost]
    public async Task<IActionResult> Create(RegisterDto dto)
    {
        if (!AllowedClasses.Contains(dto.RegisterClass))
            return BadRequest(new { message = $"RegisterClass must be one of: {string.Join(", ", AllowedClasses)}." });
        if (!await db.Stores.AnyAsync(s => s.Id == dto.StoreId))
            return BadRequest(new { message = $"Store {dto.StoreId} does not exist." });
        if (await db.Registers.AnyAsync(r => r.StoreId == dto.StoreId && r.RegisterNo == dto.RegisterNo))
            return Conflict(new { message = $"Register #{dto.RegisterNo} already exists for this store." });

        var r = MapDto(new Register(), dto);
        r.CreatedAt = DateTime.UtcNow;
        r.UpdatedAt = DateTime.UtcNow;
        db.Registers.Add(r);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = r.Id }, r);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, RegisterDto dto)
    {
        var r = await db.Registers.FindAsync(id);
        if (r is null) return NotFound();
        if (!AllowedClasses.Contains(dto.RegisterClass))
            return BadRequest(new { message = $"RegisterClass must be one of: {string.Join(", ", AllowedClasses)}." });
        if (!await db.Stores.AnyAsync(s => s.Id == dto.StoreId))
            return BadRequest(new { message = $"Store {dto.StoreId} does not exist." });
        if ((r.StoreId != dto.StoreId || r.RegisterNo != dto.RegisterNo)
            && await db.Registers.AnyAsync(x => x.StoreId == dto.StoreId && x.RegisterNo == dto.RegisterNo))
            return Conflict(new { message = $"Register #{dto.RegisterNo} already exists for that store." });

        MapDto(r, dto);
        r.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(r);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var r = await db.Registers.FindAsync(id);
        if (r is null) return NotFound();
        r.IsActive = !r.IsActive;
        r.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(r);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var r = await db.Registers.FindAsync(id);
        if (r is null) return NotFound();
        db.Registers.Remove(r);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }

    private static Register MapDto(Register r, RegisterDto d)
    {
        r.StoreId          = d.StoreId;
        r.RegisterNo       = d.RegisterNo;
        r.RegisterClass    = d.RegisterClass;
        r.Description      = d.Description;
        r.IsActive         = d.IsActive;
        r.IpAddress        = d.IpAddress;
        r.CommPort         = d.CommPort;
        r.LineSpeed        = d.LineSpeed;
        r.Parity           = d.Parity;
        r.RegisterPath     = d.RegisterPath;
        r.DcrPath          = d.DcrPath;
        r.OutboundPath     = d.OutboundPath;
        r.PullType         = d.PullType;
        r.PullTimePeriod   = d.PullTimePeriod;
        r.PullTimeSet      = d.PullTimeSet;
        r.XmlVersion       = d.XmlVersion;
        r.WayneRegisterType = d.WayneRegisterType;
        r.UpdateSalesFrom  = d.UpdateSalesFrom;
        r.FileNamePattern  = d.FileNamePattern;
        r.UsesThirdPartyInterfaceForXmlFiles = d.UsesThirdPartyInterfaceForXmlFiles;
        r.LastPullAt       = d.LastPullAt;
        r.Notes            = d.Notes;
        return r;
    }
}
