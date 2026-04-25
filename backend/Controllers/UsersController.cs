using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;
using WorkingPrototypeApi.Services;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/users")]
public class UsersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? search, [FromQuery] string? role)
    {
        var q = db.AppUsers.AsQueryable();
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(u => u.Name.ToLower().Contains(s)
                          || u.Email.ToLower().Contains(s)
                          || u.Username.ToLower().Contains(s));
        }
        if (!string.IsNullOrEmpty(role)) q = q.Where(u => u.Role == role);
        var users = await q.OrderBy(u => u.Name).Select(u => new
        {
            u.Id, u.Name, u.Email, u.Username, u.Role, u.Department, u.Phone,
            u.IsActive, u.LastLogin, u.CreatedAt,
        }).ToListAsync();
        return Ok(users);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var user = await db.AppUsers.FindAsync(id);
        if (user is null) return NotFound();
        return Ok(new
        {
            user.Id, user.Name, user.Email, user.Username, user.Role, user.Department, user.Phone,
            user.IsActive, user.LastLogin, user.CreatedAt,
        });
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreateAppUserDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Password))
            return BadRequest(new { message = "Password is required" });
        if (await db.AppUsers.AnyAsync(u => u.Email == dto.Email))
            return Conflict(new { message = "Email already exists" });
        if (await db.AppUsers.AnyAsync(u => u.Username.ToLower() == dto.Username.ToLower()))
            return Conflict(new { message = "Username already exists" });

        var (hash, salt) = PasswordHasher.Hash(dto.Password);
        var user = new AppUser
        {
            Name = dto.Name, Email = dto.Email, Username = dto.Username,
            PasswordHash = hash, PasswordSalt = salt,
            Role = dto.Role, Department = dto.Department, Phone = dto.Phone,
        };
        db.AppUsers.Add(user);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = user.Id },
            new { user.Id, user.Name, user.Email, user.Username, user.Role });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CreateAppUserDto dto)
    {
        var user = await db.AppUsers.FindAsync(id);
        if (user is null) return NotFound();
        if (await db.AppUsers.AnyAsync(u => u.Email == dto.Email && u.Id != id))
            return Conflict(new { message = "Email already exists" });
        if (await db.AppUsers.AnyAsync(u => u.Username.ToLower() == dto.Username.ToLower() && u.Id != id))
            return Conflict(new { message = "Username already exists" });

        user.Name = dto.Name; user.Email = dto.Email; user.Username = dto.Username;
        user.Role = dto.Role; user.Department = dto.Department; user.Phone = dto.Phone;

        if (!string.IsNullOrWhiteSpace(dto.Password))
        {
            var (hash, salt) = PasswordHasher.Hash(dto.Password);
            user.PasswordHash = hash;
            user.PasswordSalt = salt;
        }
        await db.SaveChangesAsync();
        return Ok(new { user.Id, user.Name, user.Email, user.Username, user.Role });
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var user = await db.AppUsers.FindAsync(id);
        if (user is null) return NotFound();
        user.IsActive = !user.IsActive;
        await db.SaveChangesAsync();
        return Ok(new { user.Id, user.IsActive });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var user = await db.AppUsers.FindAsync(id);
        if (user is null) return NotFound();
        var currentUser = HttpContext.Items["User"] as AppUser;
        if (currentUser?.Id == id)
            return BadRequest(new { message = "Cannot delete your own account" });
        db.AppUsers.Remove(user);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
