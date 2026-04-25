using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery(Name = "low_stock")] bool lowStock = false)
    {
        var q = db.Products.AsQueryable();

        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(p => p.Name.ToLower().Contains(s)
                          || p.Sku.ToLower().Contains(s)
                          || p.Category.ToLower().Contains(s));
        }
        if (!string.IsNullOrEmpty(category))
            q = q.Where(p => p.Category.ToLower() == category.ToLower());
        if (lowStock)
            q = q.Where(p => p.Quantity <= p.ReorderLevel);

        return Ok(await q.OrderBy(p => p.Name).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var product = await db.Products.FindAsync(id);
        return product is null ? NotFound() : Ok(product);
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreateProductDto dto)
    {
        if (await db.Products.AnyAsync(p => p.Sku == dto.Sku))
            return Conflict(new { message = "SKU already exists" });

        var product = new Product
        {
            Sku = dto.Sku, Name = dto.Name, Description = dto.Description,
            Category = dto.Category, Unit = dto.Unit, CostPrice = dto.CostPrice,
            SellPrice = dto.SellPrice, Quantity = dto.Quantity, ReorderLevel = dto.ReorderLevel,
        };
        db.Products.Add(product);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Show), new { id = product.Id }, product);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, UpdateProductDto dto)
    {
        var product = await db.Products.FindAsync(id);
        if (product is null) return NotFound();

        if (dto.Name is not null) product.Name = dto.Name;
        if (dto.Description is not null) product.Description = dto.Description;
        if (dto.Category is not null) product.Category = dto.Category;
        if (dto.Unit is not null) product.Unit = dto.Unit;
        if (dto.CostPrice.HasValue) product.CostPrice = dto.CostPrice.Value;
        if (dto.SellPrice.HasValue) product.SellPrice = dto.SellPrice.Value;
        if (dto.Quantity.HasValue) product.Quantity = dto.Quantity.Value;
        if (dto.ReorderLevel.HasValue) product.ReorderLevel = dto.ReorderLevel.Value;
        product.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return Ok(product);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var product = await db.Products.FindAsync(id);
        if (product is null) return NotFound();
        db.Products.Remove(product);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }

    [HttpGet("meta/categories")]
    public async Task<IActionResult> Categories()
        => Ok(await db.Products.Select(p => p.Category).Distinct().OrderBy(c => c).ToListAsync());
}
