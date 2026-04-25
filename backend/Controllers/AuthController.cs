using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;
using WorkingPrototypeApi.Services;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db) : ControllerBase
{
    private const int MaxFailedAttempts  = 5;
    private const int LockoutMinutes     = 15;
    private const int SessionHours       = 24;

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await db.AppUsers
            .FirstOrDefaultAsync(u => u.Username.ToLower() == dto.Username.ToLower());

        if (user is null)
            return Unauthorized(new { message = "Invalid username or password" });

        if (!user.IsActive)
            return Unauthorized(new { message = "Account is disabled" });

        if (user.LockedUntil is not null && user.LockedUntil > DateTime.UtcNow)
        {
            var mins = (int)Math.Ceiling((user.LockedUntil.Value - DateTime.UtcNow).TotalMinutes);
            return StatusCode(423, new { message = $"Account locked. Try again in {mins} minute(s)." });
        }

        if (!PasswordHasher.Verify(dto.Password, user.PasswordHash, user.PasswordSalt))
        {
            user.FailedLoginAttempts++;
            if (user.FailedLoginAttempts >= MaxFailedAttempts)
            {
                user.LockedUntil = DateTime.UtcNow.AddMinutes(LockoutMinutes);
                user.FailedLoginAttempts = 0;
            }
            await db.SaveChangesAsync();
            return Unauthorized(new { message = "Invalid username or password" });
        }

        user.FailedLoginAttempts = 0;
        user.LockedUntil = null;
        user.LastLogin   = DateTime.UtcNow;

        var token = TokenService.Generate();
        var session = new UserSession
        {
            UserId    = user.Id,
            TokenHash = TokenService.HashToken(token),
            ExpiresAt = DateTime.UtcNow.AddHours(SessionHours),
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
            UserAgent = Request.Headers["User-Agent"].ToString(),
        };
        db.UserSessions.Add(session);
        await db.SaveChangesAsync();

        return Ok(new
        {
            token,
            expires_at = session.ExpiresAt,
            user = new
            {
                id = user.Id,
                name = user.Name,
                username = user.Username,
                email = user.Email,
                role = user.Role,
                department = user.Department,
            }
        });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var auth = Request.Headers["Authorization"].ToString();
        if (auth.StartsWith("Bearer "))
        {
            var token     = auth["Bearer ".Length..].Trim();
            var tokenHash = TokenService.HashToken(token);
            var session   = await db.UserSessions.FirstOrDefaultAsync(s => s.TokenHash == tokenHash);
            if (session is not null)
            {
                db.UserSessions.Remove(session);
                await db.SaveChangesAsync();
            }
        }
        return Ok(new { success = true });
    }

    [HttpGet("me")]
    public IActionResult Me()
    {
        var user = HttpContext.Items["User"] as AppUser;
        if (user is null) return Unauthorized();
        return Ok(new
        {
            id = user.Id,
            name = user.Name,
            username = user.Username,
            email = user.Email,
            role = user.Role,
            department = user.Department,
        });
    }

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
    {
        var user = HttpContext.Items["User"] as AppUser;
        if (user is null) return Unauthorized();
        if (!PasswordHasher.Verify(dto.CurrentPassword, user.PasswordHash, user.PasswordSalt))
            return BadRequest(new { message = "Current password is incorrect" });

        var tracked = await db.AppUsers.FindAsync(user.Id);
        if (tracked is null) return NotFound();
        var (hash, salt) = PasswordHasher.Hash(dto.NewPassword);
        tracked.PasswordHash = hash;
        tracked.PasswordSalt = salt;

        // Invalidate all sessions except current
        var auth = Request.Headers["Authorization"].ToString();
        var currentHash = auth.StartsWith("Bearer ")
            ? TokenService.HashToken(auth["Bearer ".Length..].Trim())
            : string.Empty;
        var otherSessions = await db.UserSessions
            .Where(s => s.UserId == user.Id && s.TokenHash != currentHash).ToListAsync();
        db.UserSessions.RemoveRange(otherSessions);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
