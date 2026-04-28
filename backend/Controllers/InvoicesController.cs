using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/invoices")]
public class InvoicesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index(
        [FromQuery] string? status,
        [FromQuery(Name = "customer_id")] int? customerId,
        [FromQuery] string? search)
    {
        var q = db.Invoices.AsQueryable();

        if (!string.IsNullOrEmpty(status)) q = q.Where(i => i.Status == status);
        if (customerId.HasValue) q = q.Where(i => i.CustomerId == customerId);
        if (!string.IsNullOrEmpty(search))
        {
            var s = search.ToLower();
            q = q.Where(i => i.InvoiceNumber.ToLower().Contains(s) || i.Customer.Name.ToLower().Contains(s));
        }

        var rows = await q.OrderByDescending(i => i.CreatedAt).Select(i => new
        {
            i.Id, i.InvoiceNumber, i.CustomerId,
            Customer = new { i.Customer.Id, i.Customer.Name, i.Customer.Email, i.Customer.Phone },
            i.Subtotal, i.TaxRate, i.TaxAmount, i.Total, i.Status,
            i.IssueDate, i.DueDate, i.PaidDate, i.Notes, i.CreatedAt,
            Items = i.Items.Select(ii => new
            {
                ii.Id, ii.InvoiceId, ii.ProductId,
                Product = new { ii.Product.Id, ii.Product.Sku, ii.Product.Name, ii.Product.Unit, ii.Product.SellPrice },
                ii.Quantity, ii.UnitPrice, ii.Total,
            }),
        }).ToListAsync();
        return Ok(rows);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Show(int id)
    {
        var invoice = await db.Invoices.Where(i => i.Id == id).Select(i => new
        {
            i.Id, i.InvoiceNumber, i.CustomerId,
            Customer = new { i.Customer.Id, i.Customer.Name, i.Customer.Email, i.Customer.Phone },
            i.Subtotal, i.TaxRate, i.TaxAmount, i.Total, i.Status,
            i.IssueDate, i.DueDate, i.PaidDate, i.Notes, i.CreatedAt,
            Items = i.Items.Select(ii => new
            {
                ii.Id, ii.InvoiceId, ii.ProductId,
                Product = new { ii.Product.Id, ii.Product.Sku, ii.Product.Name, ii.Product.Unit, ii.Product.SellPrice },
                ii.Quantity, ii.UnitPrice, ii.Total,
            }),
        }).FirstOrDefaultAsync();
        return invoice is null ? NotFound() : Ok(invoice);
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreateInvoiceDto dto)
    {
        if (dto.Items.Count == 0) return BadRequest(new { message = "Items required" });

        var customer = await db.Customers.FindAsync(dto.CustomerId);
        if (customer is null) return NotFound(new { message = "Customer not found" });

        await using var tx = await db.Database.BeginTransactionAsync();

        // Generate invoice number
        var lastNum = await db.Invoices.OrderByDescending(i => i.Id).Select(i => i.InvoiceNumber).FirstOrDefaultAsync();
        var nextSeq = lastNum is not null ? int.Parse(lastNum.Replace("INV-", "")) + 1 : 1001;
        var invoiceNumber = $"INV-{nextSeq:D5}";

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            CustomerId = dto.CustomerId,
            TaxRate = dto.TaxRate,
            Status = "draft",
            IssueDate = DateOnly.FromDateTime(DateTime.UtcNow),
            DueDate = dto.DueDate is not null ? DateOnly.Parse(dto.DueDate) : DateOnly.FromDateTime(DateTime.UtcNow.AddDays(30)),
            Notes = dto.Notes,
        };
        db.Invoices.Add(invoice);
        await db.SaveChangesAsync();

        decimal subtotal = 0;
        foreach (var itemDto in dto.Items)
        {
            var product = await db.Products.FindAsync(itemDto.ProductId);
            if (product is null) continue;

            var unitPrice = itemDto.UnitPrice ?? product.SellPrice;
            var lineTotal = unitPrice * itemDto.Quantity;

            db.InvoiceItems.Add(new InvoiceItem
            {
                InvoiceId = invoice.Id,
                ProductId = product.Id,
                Quantity = itemDto.Quantity,
                UnitPrice = unitPrice,
                Total = lineTotal,
            });

            product.Quantity -= itemDto.Quantity;
            product.UpdatedAt = DateTime.UtcNow;

            db.StockMovements.Add(new StockMovement
            {
                ProductId = product.Id,
                Type = "out",
                Quantity = itemDto.Quantity,
                Reason = "Invoice sale",
                Reference = invoiceNumber,
            });

            subtotal += lineTotal;
        }

        var taxAmount = subtotal * (dto.TaxRate / 100);
        invoice.Subtotal = subtotal;
        invoice.TaxAmount = taxAmount;
        invoice.Total = subtotal + taxAmount;

        await db.SaveChangesAsync();
        await tx.CommitAsync();

        return CreatedAtAction(nameof(Show), new { id = invoice.Id },
            await db.Invoices.Where(i => i.Id == invoice.Id).Select(i => new
            {
                i.Id, i.InvoiceNumber, i.CustomerId,
                Customer = new { i.Customer.Id, i.Customer.Name, i.Customer.Email, i.Customer.Phone },
                i.Subtotal, i.TaxRate, i.TaxAmount, i.Total, i.Status,
                i.IssueDate, i.DueDate, i.PaidDate, i.Notes, i.CreatedAt,
                Items = i.Items.Select(ii => new
                {
                    ii.Id, ii.InvoiceId, ii.ProductId,
                    Product = new { ii.Product.Id, ii.Product.Sku, ii.Product.Name, ii.Product.Unit, ii.Product.SellPrice },
                    ii.Quantity, ii.UnitPrice, ii.Total,
                }),
            }).FirstAsync());
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, UpdateStatusDto dto)
    {
        var allowed = new[] { "draft", "sent", "paid", "overdue", "cancelled" };
        if (!allowed.Contains(dto.Status)) return BadRequest(new { message = "Invalid status" });

        var invoice = await db.Invoices.FirstOrDefaultAsync(i => i.Id == id);
        if (invoice is null) return NotFound();

        invoice.Status = dto.Status;
        if (dto.Status == "paid") invoice.PaidDate = DateOnly.FromDateTime(DateTime.UtcNow);

        await db.SaveChangesAsync();
        return Ok(new { invoice.Id, invoice.Status, invoice.PaidDate });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var invoice = await db.Invoices.FindAsync(id);
        if (invoice is null) return NotFound();
        db.Invoices.Remove(invoice);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }
}
