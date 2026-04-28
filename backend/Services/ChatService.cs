using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Data;

namespace WorkingPrototypeApi.Services;

public record ChatMessage(string Role, string Content);
public record ChatRequest(List<ChatMessage> Messages);

public class ChatService(HttpClient http, AppDbContext db, IConfiguration cfg)
{
    private readonly string _apiKey = cfg["Anthropic:ApiKey"]
        ?? Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY")
        ?? "";
    private const string Model = "claude-sonnet-4-6";
    private const string Endpoint = "https://api.anthropic.com/v1/messages";
    private const string SystemPrompt =
        "You are an assistant for the WorkingPrototype ERP system. Help users by answering questions " +
        "about their store, inventory, customers, invoices, suppliers, and finances. " +
        "Use the provided tools to look up real data when the user asks about specific numbers or records. " +
        "Be concise. Format numbers with commas and currency symbols where helpful. " +
        "If you don't know something or the data isn't available, say so clearly.";

    private static readonly object[] Tools = new object[]
    {
        new {
            name = "get_dashboard_stats",
            description = "Get a snapshot of the ERP: total products, low-stock count, inventory value, customer count, supplier count, invoice counts/status, total revenue, total expenses, net profit, pending purchase orders.",
            input_schema = new { type = "object", properties = new { } }
        },
        new {
            name = "list_stores",
            description = "List stores with store_no, description, location, region, district, and active status.",
            input_schema = new {
                type = "object",
                properties = new {
                    search = new { type = "string", description = "Optional filter (matches store_no, description, region, district)." },
                    limit  = new { type = "integer", description = "Max rows (default 50)." }
                }
            }
        },
        new {
            name = "list_products",
            description = "List products with sku, name, category, quantity, cost_price, sell_price, reorder_level.",
            input_schema = new {
                type = "object",
                properties = new {
                    search    = new { type = "string", description = "Filter by sku/name/category." },
                    low_stock = new { type = "boolean", description = "If true, return only items at or below reorder level." },
                    limit     = new { type = "integer", description = "Max rows (default 25)." }
                }
            }
        },
        new {
            name = "list_customers",
            description = "List customers with name, email, phone, city, tax_id.",
            input_schema = new {
                type = "object",
                properties = new {
                    search = new { type = "string" },
                    limit  = new { type = "integer" }
                }
            }
        },
        new {
            name = "list_invoices",
            description = "List invoices with number, customer, issue_date, total, status (draft|sent|paid|overdue).",
            input_schema = new {
                type = "object",
                properties = new {
                    status = new { type = "string", description = "Filter by status." },
                    limit  = new { type = "integer", description = "Max rows (default 25)." }
                }
            }
        },
        new {
            name = "list_purchase_orders",
            description = "List purchase orders with number, supplier, status, total, expected date.",
            input_schema = new {
                type = "object",
                properties = new {
                    status = new { type = "string" },
                    limit  = new { type = "integer" }
                }
            }
        },
        new {
            name = "top_products",
            description = "Top selling products by units/revenue based on invoiced items.",
            input_schema = new {
                type = "object",
                properties = new { limit = new { type = "integer", description = "Default 5." } }
            }
        }
    };

    public async Task<string> Send(List<ChatMessage> userMessages, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(_apiKey) || _apiKey.StartsWith("PASTE_"))
            return "The chat assistant is not configured. Paste your Anthropic API key into backend/appsettings.Development.json (or set ANTHROPIC_API_KEY env var) and restart the backend.";

        // Convert simple text history to the Anthropic content-block format.
        var convo = new List<object>();
        foreach (var m in userMessages)
            convo.Add(new { role = m.Role, content = new object[] { new { type = "text", text = m.Content } } });

        // Tool-use loop: cap iterations to avoid runaways.
        for (int iter = 0; iter < 6; iter++)
        {
            var body = new
            {
                model = Model,
                max_tokens = 1024,
                system = SystemPrompt,
                tools = Tools,
                messages = convo,
            };
            var req = new HttpRequestMessage(HttpMethod.Post, Endpoint)
            {
                Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json")
            };
            req.Headers.Add("x-api-key", _apiKey);
            req.Headers.Add("anthropic-version", "2023-06-01");

            using var res = await http.SendAsync(req, ct);
            var raw = await res.Content.ReadAsStringAsync(ct);
            if (!res.IsSuccessStatusCode)
                return $"Chat error: {(int)res.StatusCode} {res.ReasonPhrase}. {Truncate(raw, 300)}";

            using var doc = JsonDocument.Parse(raw);
            var root = doc.RootElement;
            var stopReason = root.GetProperty("stop_reason").GetString();
            var contentArr = root.GetProperty("content");

            if (stopReason != "tool_use")
            {
                // Concatenate any text blocks
                var sb = new StringBuilder();
                foreach (var block in contentArr.EnumerateArray())
                    if (block.GetProperty("type").GetString() == "text")
                        sb.Append(block.GetProperty("text").GetString());
                return sb.ToString().Trim();
            }

            // Echo assistant turn into convo, then run each tool_use and append tool_result.
            convo.Add(new { role = "assistant", content = JsonSerializer.Deserialize<JsonElement>(contentArr.GetRawText()) });
            var toolResults = new List<object>();
            foreach (var block in contentArr.EnumerateArray())
            {
                if (block.GetProperty("type").GetString() != "tool_use") continue;
                var toolId   = block.GetProperty("id").GetString()!;
                var toolName = block.GetProperty("name").GetString()!;
                var input    = block.GetProperty("input");
                string output;
                try { output = await ExecuteTool(toolName, input); }
                catch (Exception ex) { output = JsonSerializer.Serialize(new { error = ex.Message }); }
                toolResults.Add(new { type = "tool_result", tool_use_id = toolId, content = output });
            }
            convo.Add(new { role = "user", content = toolResults });
        }
        return "The assistant exceeded the tool-use loop limit.";
    }

    private static string Truncate(string s, int n) => s.Length <= n ? s : s[..n] + "…";

    private async Task<string> ExecuteTool(string name, JsonElement input)
    {
        string? GetStr(string k) => input.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
        int    GetInt(string k, int dflt) => input.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetInt32() : dflt;
        bool   GetBool(string k) => input.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.True;

        switch (name)
        {
            case "get_dashboard_stats":
            {
                var paid    = await db.Invoices.Where(i => i.Status == "paid").SumAsync(i => (double)i.Total);
                var unpaid  = new[] { "draft", "sent", "overdue" };
                return Json(new
                {
                    total_products      = await db.Products.CountAsync(),
                    low_stock_count     = await db.Products.CountAsync(p => p.Quantity <= p.ReorderLevel),
                    inventory_cost      = Math.Round(await db.Products.SumAsync(p => (double)(p.Quantity * p.CostPrice)), 2),
                    inventory_retail    = Math.Round(await db.Products.SumAsync(p => (double)(p.Quantity * p.SellPrice)), 2),
                    total_customers     = await db.Customers.CountAsync(),
                    active_suppliers    = await db.Suppliers.CountAsync(s => s.IsActive),
                    total_invoices      = await db.Invoices.CountAsync(),
                    paid_invoice_count  = await db.Invoices.CountAsync(i => i.Status == "paid"),
                    unpaid_invoice_count= await db.Invoices.CountAsync(i => unpaid.Contains(i.Status)),
                    overdue_invoice_count = await db.Invoices.CountAsync(i => i.Status == "overdue"),
                    total_revenue       = Math.Round(paid, 2),
                    total_outstanding   = Math.Round(await db.Invoices.Where(i => unpaid.Contains(i.Status)).SumAsync(i => (double)i.Total), 2),
                    total_expenses      = Math.Round(await db.Expenses.SumAsync(e => (double)e.Amount), 2),
                    net_profit          = Math.Round(paid - await db.Expenses.SumAsync(e => (double)e.Amount), 2),
                    pending_po_count    = await db.PurchaseOrders.CountAsync(p => p.Status == "ordered" || p.Status == "partial"),
                    active_stores       = await db.Stores.CountAsync(s => s.IsActive),
                    total_stores        = await db.Stores.CountAsync(),
                });
            }
            case "list_stores":
            {
                var search = GetStr("search");
                var limit  = Math.Clamp(GetInt("limit", 50), 1, 200);
                var q = db.Stores.AsQueryable();
                if (!string.IsNullOrWhiteSpace(search))
                {
                    var s = search.ToLower();
                    q = q.Where(x => x.StoreNo.ToLower().Contains(s)
                                  || (x.Description ?? "").ToLower().Contains(s)
                                  || (x.Region ?? "").ToLower().Contains(s)
                                  || (x.District ?? "").ToLower().Contains(s));
                }
                var rows = await q.Take(limit).Select(x => new {
                    store_no = x.StoreNo, description = x.Description, location = x.LocationName,
                    region = x.Region, district = x.District, is_active = x.IsActive,
                }).ToListAsync();
                return Json(new { count = rows.Count, rows });
            }
            case "list_products":
            {
                var search = GetStr("search");
                var limit  = Math.Clamp(GetInt("limit", 25), 1, 100);
                var lowOnly = GetBool("low_stock");
                var q = db.Products.AsQueryable();
                if (!string.IsNullOrWhiteSpace(search))
                {
                    var s = search.ToLower();
                    q = q.Where(p => p.Sku.ToLower().Contains(s)
                                  || p.Name.ToLower().Contains(s)
                                  || (p.Category ?? "").ToLower().Contains(s));
                }
                if (lowOnly) q = q.Where(p => p.Quantity <= p.ReorderLevel);
                var rows = await q.Take(limit).Select(p => new {
                    sku = p.Sku, name = p.Name, category = p.Category,
                    quantity = p.Quantity, cost_price = p.CostPrice,
                    sell_price = p.SellPrice, reorder_level = p.ReorderLevel,
                }).ToListAsync();
                return Json(new { count = rows.Count, rows });
            }
            case "list_customers":
            {
                var search = GetStr("search");
                var limit  = Math.Clamp(GetInt("limit", 25), 1, 100);
                var q = db.Customers.AsQueryable();
                if (!string.IsNullOrWhiteSpace(search))
                {
                    var s = search.ToLower();
                    q = q.Where(c => c.Name.ToLower().Contains(s) || (c.Email ?? "").ToLower().Contains(s));
                }
                var rows = await q.Take(limit).Select(c => new {
                    name = c.Name, email = c.Email, phone = c.Phone,
                    city = c.City, tax_id = c.TaxId,
                }).ToListAsync();
                return Json(new { count = rows.Count, rows });
            }
            case "list_invoices":
            {
                var status = GetStr("status");
                var limit  = Math.Clamp(GetInt("limit", 25), 1, 100);
                var q = db.Invoices.AsQueryable();
                if (!string.IsNullOrWhiteSpace(status)) q = q.Where(i => i.Status == status);
                var rows = await q.OrderByDescending(i => i.IssueDate).Take(limit)
                    .Select(i => new {
                        number = i.InvoiceNumber, customer = i.Customer.Name,
                        issue_date = i.IssueDate.ToString("yyyy-MM-dd"),
                        total = i.Total, status = i.Status,
                    }).ToListAsync();
                return Json(new { count = rows.Count, rows });
            }
            case "list_purchase_orders":
            {
                var status = GetStr("status");
                var limit  = Math.Clamp(GetInt("limit", 25), 1, 100);
                var q = db.PurchaseOrders.AsQueryable();
                if (!string.IsNullOrWhiteSpace(status)) q = q.Where(p => p.Status == status);
                var rows = await q.OrderByDescending(p => p.OrderDate).Take(limit)
                    .Select(p => new {
                        number = p.PoNumber, supplier = p.Supplier.Name,
                        status = p.Status, total = p.Total,
                        expected = p.ExpectedDate.HasValue ? p.ExpectedDate.Value.ToString("yyyy-MM-dd") : null,
                    }).ToListAsync();
                return Json(new { count = rows.Count, rows });
            }
            case "top_products":
            {
                var limit = Math.Clamp(GetInt("limit", 5), 1, 50);
                var rows = await db.InvoiceItems
                    .GroupBy(ii => new { ii.ProductId, ii.Product.Name, ii.Product.Sku })
                    .Select(g => new {
                        sku = g.Key.Sku, name = g.Key.Name,
                        units = g.Sum(x => x.Quantity),
                        revenue = Math.Round(g.Sum(x => (double)(x.Quantity * x.UnitPrice)), 2),
                    })
                    .OrderByDescending(x => x.revenue)
                    .Take(limit)
                    .ToListAsync();
                return Json(new { rows });
            }
        }
        return Json(new { error = $"Unknown tool: {name}" });
    }

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
        DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull,
    };
    private static string Json(object o) => JsonSerializer.Serialize(o, JsonOpts);
}
