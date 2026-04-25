using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/purchase-orders")]
public class PurchaseOrdersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index([FromQuery] string? status)
    {
        var q = db.PurchaseOrders.Include(po => po.Supplier).Include(po => po.Items).ThenInclude(i => i.Product).AsQueryable();
        if (!string.IsNullOrEmpty(status)) q = q.Where(po => po.Status == status);
        return Ok(await q.OrderByDescending(po => po.CreatedAt).ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var po = await db.PurchaseOrders
            .Include(x => x.Supplier)
            .Include(x => x.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(x => x.Id == id);
        return po is null ? NotFound() : Ok(po);
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreatePurchaseOrderDto dto)
    {
        if (dto.Items.Count == 0) return BadRequest(new { message = "Items required" });

        var supplier = await db.Suppliers.FindAsync(dto.SupplierId);
        if (supplier is null) return NotFound(new { message = "Supplier not found" });

        var lastPo = await db.PurchaseOrders.OrderByDescending(x => x.Id).Select(x => x.PoNumber).FirstOrDefaultAsync();
        var nextSeq = lastPo is not null ? int.Parse(lastPo.Replace("PO-", "")) + 1 : 5001;
        var poNumber = $"PO-{nextSeq:D5}";

        var po = new PurchaseOrder
        {
            PoNumber     = poNumber,
            SupplierId   = dto.SupplierId,
            Status       = "draft",
            OrderDate    = DateOnly.FromDateTime(DateTime.UtcNow),
            ExpectedDate = dto.ExpectedDate is not null ? DateOnly.Parse(dto.ExpectedDate) : DateOnly.FromDateTime(DateTime.UtcNow.AddDays(14)),
            Notes        = dto.Notes,
        };
        db.PurchaseOrders.Add(po);
        await db.SaveChangesAsync();

        decimal subtotal = 0;
        foreach (var item in dto.Items)
        {
            var product = await db.Products.FindAsync(item.ProductId);
            if (product is null) continue;
            var lineTotal = item.UnitCost * item.Quantity;
            db.PurchaseOrderItems.Add(new PurchaseOrderItem
            {
                PurchaseOrderId = po.Id, ProductId = product.Id,
                Quantity = item.Quantity, UnitCost = item.UnitCost, Total = lineTotal,
            });
            subtotal += lineTotal;
        }
        var taxAmt = subtotal * (dto.TaxRate / 100);
        po.Subtotal = subtotal; po.TaxAmount = taxAmt; po.Total = subtotal + taxAmt;
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(Show), new { id = po.Id }, po);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, UpdateStatusDto dto)
    {
        var allowed = new[] { "draft", "ordered", "partial", "received", "cancelled" };
        if (!allowed.Contains(dto.Status)) return BadRequest(new { message = "Invalid status" });
        var po = await db.PurchaseOrders.FindAsync(id);
        if (po is null) return NotFound();
        po.Status = dto.Status;
        if (dto.Status == "received") po.ReceivedDate = DateOnly.FromDateTime(DateTime.UtcNow);
        await db.SaveChangesAsync();
        return Ok(po);
    }

    [HttpPost("{id}/receive")]
    public async Task<IActionResult> Receive(int id, ReceivePurchaseOrderDto dto)
    {
        var po = await db.PurchaseOrders.Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == id);
        if (po is null) return NotFound();

        await using var tx = await db.Database.BeginTransactionAsync();

        foreach (var recv in dto.Items)
        {
            var item = po.Items.FirstOrDefault(i => i.Id == recv.ItemId);
            if (item is null) continue;
            var actualQty = Math.Min(recv.ReceivedQty, item.Quantity - item.ReceivedQty);
            if (actualQty <= 0) continue;

            item.ReceivedQty += actualQty;
            var product = await db.Products.FindAsync(item.ProductId);
            if (product is null) continue;
            product.Quantity += actualQty;
            product.UpdatedAt = DateTime.UtcNow;
            db.StockMovements.Add(new StockMovement
            {
                ProductId = product.Id, Type = "in", Quantity = actualQty,
                Reason = "Purchase order received", Reference = po.PoNumber,
            });
        }

        bool allReceived = po.Items.All(i => i.ReceivedQty >= i.Quantity);
        bool anyReceived = po.Items.Any(i => i.ReceivedQty > 0);
        po.Status = allReceived ? "received" : (anyReceived ? "partial" : po.Status);
        if (allReceived) po.ReceivedDate = DateOnly.FromDateTime(DateTime.UtcNow);

        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(po);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var po = await db.PurchaseOrders.FindAsync(id);
        if (po is null) return NotFound();
        if (po.Status == "received") return BadRequest(new { message = "Cannot delete a received purchase order" });
        db.PurchaseOrders.Remove(po);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
