using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;

namespace WorkingPrototypeApi.Services;

public class AuthMiddleware
{
    private readonly RequestDelegate _next;
    private static readonly string[] PublicPaths =
    {
        "/api/auth/login",
        "/api/health",
    };

    public AuthMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext ctx, AppDbContext db)
    {
        var path = ctx.Request.Path.Value?.ToLower() ?? "";

        // Bypass non-API routes and public endpoints
        if (!path.StartsWith("/api/") || PublicPaths.Any(p => path.StartsWith(p)))
        {
            await _next(ctx);
            return;
        }

        var auth = ctx.Request.Headers["Authorization"].ToString();
        if (!auth.StartsWith("Bearer "))
        {
            ctx.Response.StatusCode = 401;
            await ctx.Response.WriteAsJsonAsync(new { message = "Authentication required" });
            return;
        }

        var token     = auth["Bearer ".Length..].Trim();
        var tokenHash = TokenService.HashToken(token);

        var session = await db.UserSessions
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.TokenHash == tokenHash);

        if (session is null || session.ExpiresAt < DateTime.UtcNow || !session.User.IsActive)
        {
            if (session is not null && session.ExpiresAt < DateTime.UtcNow)
            {
                db.UserSessions.Remove(session);
                await db.SaveChangesAsync();
            }
            ctx.Response.StatusCode = 401;
            await ctx.Response.WriteAsJsonAsync(new { message = "Invalid or expired token" });
            return;
        }

        ctx.Items["User"]   = session.User;
        ctx.Items["UserId"] = session.User.Id;

        await _next(ctx);
    }
}
