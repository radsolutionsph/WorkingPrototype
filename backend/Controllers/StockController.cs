using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/stock")]
public class StockController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index(
        [FromQuery(Name = "product_id")] int? productId,
        [FromQuery] string? type)
    {
        var q = db.StockMovements.Include(s => s.Product).AsQueryable();
        if (productId.HasValue) q = q.Where(s => s.ProductId == productId);
        if (!string.IsNullOrEmpty(type)) q = q.Where(s => s.Type == type);
        return Ok(await q.OrderByDescending(s => s.CreatedAt).Take(100).ToListAsync());
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreateStockMovementDto dto)
    {
        var product = await db.Products.FindAsync(dto.ProductId);
        if (product is null) return NotFound(new { message = "Product not found" });

        switch (dto.Type)
        {
            case "in":         product.Quantity += dto.Quantity; break;
            case "out":        product.Quantity -= dto.Quantity; break;
            case "adjustment": product.Quantity = dto.Quantity;  break;
            default: return BadRequest(new { message = "Type must be in, out, or adjustment" });
        }
        product.UpdatedAt = DateTime.UtcNow;

        var movement = new StockMovement
        {
            ProductId = dto.ProductId, Type = dto.Type,
            Quantity = dto.Quantity, Reason = dto.Reason, Reference = dto.Reference,
        };
        db.StockMovements.Add(movement);
        await db.SaveChangesAsync();

        await db.Entry(movement).Reference(m => m.Product).LoadAsync();
        return CreatedAtAction(null, movement);
    }
}
