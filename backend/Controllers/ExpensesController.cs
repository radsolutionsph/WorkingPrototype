using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/expenses")]
public class ExpensesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Index(
        [FromQuery] string? category,
        [FromQuery(Name = "date_from")] string? dateFrom,
        [FromQuery(Name = "date_to")]   string? dateTo)
    {
        var q = db.Expenses.AsQueryable();
        if (!string.IsNullOrEmpty(category)) q = q.Where(e => e.Category == category);
        if (!string.IsNullOrEmpty(dateFrom))  q = q.Where(e => e.Date >= DateOnly.Parse(dateFrom));
        if (!string.IsNullOrEmpty(dateTo))    q = q.Where(e => e.Date <= DateOnly.Parse(dateTo));
        return Ok(await q.OrderByDescending(e => e.Date).ToListAsync());
    }

    [HttpPost]
    public async Task<IActionResult> Store(CreateExpenseDto dto)
    {
        var expense = new Expense
        {
            Category      = dto.Category,
            Description   = dto.Description,
            Amount        = dto.Amount,
            Date          = dto.Date is not null ? DateOnly.Parse(dto.Date) : DateOnly.FromDateTime(DateTime.UtcNow),
            Reference     = dto.Reference,
            Vendor        = dto.Vendor,
            PaymentMethod = dto.PaymentMethod,
        };
        db.Expenses.Add(expense);
        await db.SaveChangesAsync();
        return CreatedAtAction(null, expense);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CreateExpenseDto dto)
    {
        var expense = await db.Expenses.FindAsync(id);
        if (expense is null) return NotFound();
        expense.Category      = dto.Category;
        expense.Description   = dto.Description;
        expense.Amount        = dto.Amount;
        expense.Date          = dto.Date is not null ? DateOnly.Parse(dto.Date) : expense.Date;
        expense.Reference     = dto.Reference;
        expense.Vendor        = dto.Vendor;
        expense.PaymentMethod = dto.PaymentMethod;
        await db.SaveChangesAsync();
        return Ok(expense);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Destroy(int id)
    {
        var expense = await db.Expenses.FindAsync(id);
        if (expense is null) return NotFound();
        db.Expenses.Remove(expense);
        await db.SaveChangesAsync();
        return Ok(new { success = true });
    }

    [HttpGet("categories")]
    public async Task<IActionResult> Categories()
        => Ok(await db.Expenses.Select(e => e.Category).Distinct().OrderBy(c => c).ToListAsync());
}
