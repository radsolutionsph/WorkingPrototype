using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;

namespace WorkingPrototypeApi.Controllers;

[ApiController]
[Route("api/reports")]
public class ReportsController(AppDbContext db) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard()
    {
        var totalProducts = await db.Products.CountAsync();
        var lowStock      = await db.Products.CountAsync(p => p.Quantity <= p.ReorderLevel);
        var invCost       = await db.Products.SumAsync(p => (double)(p.Quantity * p.CostPrice));
        var invRetail     = await db.Products.SumAsync(p => (double)(p.Quantity * p.SellPrice));

        var totalCustomers  = await db.Customers.CountAsync();
        var totalSuppliers  = await db.Suppliers.CountAsync(s => s.IsActive);
        var totalInvoices   = await db.Invoices.CountAsync();
        var paidCount       = await db.Invoices.CountAsync(i => i.Status == "paid");
        var paidRevenue     = await db.Invoices.Where(i => i.Status == "paid").SumAsync(i => (double)i.Total);
        var unpaidStatuses  = new[] { "draft", "sent", "overdue" };
        var unpaidCount     = await db.Invoices.CountAsync(i => unpaidStatuses.Contains(i.Status));
        var outstanding     = await db.Invoices.Where(i => unpaidStatuses.Contains(i.Status)).SumAsync(i => (double)i.Total);
        var overdueCount    = await db.Invoices.CountAsync(i => i.Status == "overdue");
        var totalExpenses   = await db.Expenses.SumAsync(e => (double)e.Amount);
        var pendingPoCount  = await db.PurchaseOrders.CountAsync(po => po.Status == "ordered" || po.Status == "partial");

        return Ok(new
        {
            inventory = new
            {
                total_products       = totalProducts,
                low_stock_products   = lowStock,
                total_inventory_value = Math.Round(invCost, 2),
                total_retail_value   = Math.Round(invRetail, 2),
            },
            customers = new { total_customers = totalCustomers, total_suppliers = totalSuppliers },
            invoicing = new
            {
                total_invoices    = totalInvoices,
                paid_count        = paidCount,
                unpaid_count      = unpaidCount,
                overdue_count     = overdueCount,
                total_revenue     = Math.Round(paidRevenue, 2),
                total_outstanding = Math.Round(outstanding, 2),
            },
            finance = new
            {
                total_expenses  = Math.Round(totalExpenses, 2),
                net_profit      = Math.Round(paidRevenue - totalExpenses, 2),
                pending_po_count = pendingPoCount,
            },
        });
    }

    [HttpGet("revenue")]
    public async Task<IActionResult> Revenue()
    {
        var data = await db.Invoices
            .GroupBy(i => i.IssueDate.ToString("yyyy-MM"))
            .Select(g => new
            {
                month         = g.Key,
                revenue       = Math.Round(g.Where(i => i.Status == "paid").Sum(i => (double)i.Total), 2),
                invoice_count = g.Count(),
            })
            .OrderBy(x => x.month)
            .ToListAsync();
        return Ok(data);
    }

    [HttpGet("top-products")]
    public async Task<IActionResult> TopProducts()
    {
        var data = await db.InvoiceItems
            .GroupBy(ii => new { ii.ProductId, ii.Product.Name, ii.Product.Sku })
            .Select(g => new
            {
                product_id    = g.Key.ProductId,
                name          = g.Key.Name,
                sku           = g.Key.Sku,
                total_qty     = g.Sum(ii => ii.Quantity),
                total_revenue = Math.Round(g.Sum(ii => (double)ii.Total), 2),
            })
            .OrderByDescending(x => x.total_revenue)
            .Take(10)
            .ToListAsync();
        return Ok(data);
    }

    [HttpGet("top-customers")]
    public async Task<IActionResult> TopCustomers()
    {
        var data = await db.Invoices
            .Where(i => i.Status == "paid")
            .GroupBy(i => new { i.CustomerId, i.Customer.Name })
            .Select(g => new
            {
                customer_id   = g.Key.CustomerId,
                name          = g.Key.Name,
                invoice_count = g.Count(),
                total_spent   = Math.Round(g.Sum(i => (double)i.Total), 2),
            })
            .OrderByDescending(x => x.total_spent)
            .Take(10)
            .ToListAsync();
        return Ok(data);
    }

    [HttpGet("inventory-valuation")]
    public async Task<IActionResult> InventoryValuation()
    {
        var data = await db.Products
            .GroupBy(p => p.Category)
            .Select(g => new
            {
                category     = g.Key,
                item_count   = g.Count(),
                total_cost   = Math.Round(g.Sum(p => (double)(p.Quantity * p.CostPrice)), 2),
                total_retail = Math.Round(g.Sum(p => (double)(p.Quantity * p.SellPrice)), 2),
            })
            .ToListAsync();

        var result = data.Select(d => new
        {
            d.category, d.item_count, d.total_cost, d.total_retail,
            margin = d.total_retail > 0
                ? Math.Round((d.total_retail - d.total_cost) / d.total_retail * 100, 1)
                : 0,
        });
        return Ok(result);
    }

    [HttpGet("finance")]
    public async Task<IActionResult> Finance()
    {
        var currentYear = DateTime.UtcNow.Year;

        var monthlyRevenue = await db.Invoices
            .Where(i => i.Status == "paid" && i.IssueDate.Year == currentYear)
            .GroupBy(i => i.IssueDate.Month)
            .Select(g => new { month = g.Key, revenue = g.Sum(i => (double)i.Total) })
            .ToListAsync();

        var monthlyExpenses = await db.Expenses
            .Where(e => e.Date.Year == currentYear)
            .GroupBy(e => e.Date.Month)
            .Select(g => new { month = g.Key, expenses = g.Sum(e => (double)e.Amount) })
            .ToListAsync();

        var monthly = Enumerable.Range(1, 12).Select(m => new
        {
            month        = m,
            month_name   = new DateTime(currentYear, m, 1).ToString("MMM"),
            revenue      = Math.Round(monthlyRevenue.FirstOrDefault(r => r.month == m)?.revenue ?? 0, 2),
            expenses     = Math.Round(monthlyExpenses.FirstOrDefault(e => e.month == m)?.expenses ?? 0, 2),
        }).ToList();

        var totalRevenue  = monthly.Sum(m => m.revenue);
        var totalExpenses = monthly.Sum(m => m.expenses);

        return Ok(new
        {
            totals  = new { revenue = totalRevenue, expenses = totalExpenses, net_profit = totalRevenue - totalExpenses },
            monthly,
        });
    }

    [HttpGet("expenses-by-category")]
    public async Task<IActionResult> ExpensesByCategory()
    {
        var data = await db.Expenses
            .GroupBy(e => e.Category)
            .Select(g => new
            {
                category = g.Key,
                total    = Math.Round(g.Sum(e => (double)e.Amount), 2),
                count    = g.Count(),
            })
            .OrderByDescending(x => x.total)
            .ToListAsync();
        return Ok(data);
    }

    [HttpGet("monthly-pnl")]
    public async Task<IActionResult> MonthlyPnl()
    {
        var currentYear = DateTime.UtcNow.Year;
        var revenue = await db.Invoices
            .Where(i => i.Status == "paid" && i.IssueDate.Year == currentYear)
            .GroupBy(i => i.IssueDate.Month)
            .Select(g => new { month = g.Key, value = g.Sum(i => (double)i.Total) })
            .ToListAsync();

        var expenses = await db.Expenses
            .Where(e => e.Date.Year == currentYear)
            .GroupBy(e => e.Date.Month)
            .Select(g => new { month = g.Key, value = g.Sum(e => (double)e.Amount) })
            .ToListAsync();

        var result = Enumerable.Range(1, 12).Select(m => new
        {
            month     = new DateTime(currentYear, m, 1).ToString("MMM"),
            revenue   = Math.Round(revenue.FirstOrDefault(r => r.month == m)?.value ?? 0, 2),
            expenses  = Math.Round(expenses.FirstOrDefault(e => e.month == m)?.value ?? 0, 2),
            profit    = Math.Round((revenue.FirstOrDefault(r => r.month == m)?.value ?? 0)
                                 - (expenses.FirstOrDefault(e => e.month == m)?.value ?? 0), 2),
        });
        return Ok(result);
    }
}
