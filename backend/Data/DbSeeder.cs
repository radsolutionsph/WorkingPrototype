using WorkingPrototypeApi.Models;
using WorkingPrototypeApi.Services;

namespace WorkingPrototypeApi.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        SeedUsers(db);
        if (db.Products.Any()) return;

        // ─── Products ────────────────────────────────────
        var products = new List<Product>
        {
            new() { Sku="ELC-001", Name="Wireless Mouse",           Category="Electronics",     Unit="pcs",  CostPrice=8.50m,   SellPrice=19.99m,  Quantity=150, ReorderLevel=20 },
            new() { Sku="ELC-002", Name="USB-C Hub 7-in-1",         Category="Electronics",     Unit="pcs",  CostPrice=15.00m,  SellPrice=34.99m,  Quantity=85,  ReorderLevel=15 },
            new() { Sku="ELC-003", Name="Mechanical Keyboard",      Category="Electronics",     Unit="pcs",  CostPrice=28.00m,  SellPrice=59.99m,  Quantity=42,  ReorderLevel=10 },
            new() { Sku="OFF-001", Name="A4 Copy Paper (Ream)",     Category="Office Supplies", Unit="ream", CostPrice=3.20m,   SellPrice=6.99m,   Quantity=500, ReorderLevel=50 },
            new() { Sku="OFF-002", Name="Ballpoint Pen Pack (12)",  Category="Office Supplies", Unit="pack", CostPrice=1.50m,   SellPrice=4.49m,   Quantity=300, ReorderLevel=40 },
            new() { Sku="OFF-003", Name="Desk Organizer",           Category="Office Supplies", Unit="pcs",  CostPrice=7.00m,   SellPrice=16.99m,  Quantity=60,  ReorderLevel=10 },
            new() { Sku="FRN-001", Name="Office Chair Ergonomic",   Category="Furniture",       Unit="pcs",  CostPrice=95.00m,  SellPrice=199.99m, Quantity=18,  ReorderLevel=5  },
            new() { Sku="FRN-002", Name="Standing Desk 120cm",      Category="Furniture",       Unit="pcs",  CostPrice=180.00m, SellPrice=399.99m, Quantity=8,   ReorderLevel=3  },
            new() { Sku="CLN-001", Name="Hand Sanitizer 500ml",     Category="Cleaning",        Unit="btl",  CostPrice=2.00m,   SellPrice=5.99m,   Quantity=200, ReorderLevel=30 },
            new() { Sku="CLN-002", Name="Disinfectant Wipes (80ct)",Category="Cleaning",        Unit="pack", CostPrice=3.50m,   SellPrice=8.49m,   Quantity=45,  ReorderLevel=20 },
            new() { Sku="ELC-004", Name="Webcam HD 1080p",          Category="Electronics",     Unit="pcs",  CostPrice=18.00m,  SellPrice=39.99m,  Quantity=35,  ReorderLevel=10 },
            new() { Sku="ELC-005", Name="Monitor Arm Mount",        Category="Electronics",     Unit="pcs",  CostPrice=22.00m,  SellPrice=49.99m,  Quantity=25,  ReorderLevel=8  },
        };
        db.Products.AddRange(products);
        db.SaveChanges();

        // ─── Customers ───────────────────────────────────
        var customers = new List<Customer>
        {
            new() { Name="Apex Solutions Inc.",     Email="procurement@apexsolutions.com", Phone="+63-2-8555-0101",  Address="42 Commerce Blvd",    City="Manila",      TaxId="TIN-001-234-567" },
            new() { Name="Brightway Trading Co.",   Email="orders@brightway.ph",           Phone="+63-917-555-0102", Address="15 Rizal Avenue",     City="Quezon City", TaxId="TIN-002-345-678" },
            new() { Name="ClearView Enterprises",   Email="admin@clearview.com",           Phone="+63-2-8555-0103",  Address="88 Tech Park Drive",  City="Makati",      TaxId="TIN-003-456-789" },
            new() { Name="Delta Office Outfitters", Email="buy@deltaoffice.com",           Phone="+63-918-555-0104", Address="7 Industrial Way",    City="Cebu City",   TaxId="TIN-004-567-890" },
            new() { Name="Evergreen Corp.",         Email="supply@evergreencorp.com",      Phone="+63-2-8555-0105",  Address="200 Greenfield Ave",  City="Davao City",  TaxId="TIN-005-678-901" },
        };
        db.Customers.AddRange(customers);
        db.SaveChanges();

        // ─── Invoices ────────────────────────────────────
        var invoiceData = new[]
        {
            (CustIdx:0, Items:new[]{(0,20),(2,5)},      Status:"paid",    Date:"2026-01-15"),
            (CustIdx:1, Items:new[]{(3,50),(4,30),(5,10)},Status:"paid",  Date:"2026-02-01"),
            (CustIdx:2, Items:new[]{(6,3),(7,2)},        Status:"paid",   Date:"2026-02-15"),
            (CustIdx:3, Items:new[]{(1,15),(10,10)},     Status:"paid",   Date:"2026-03-01"),
            (CustIdx:4, Items:new[]{(8,40),(9,20)},      Status:"overdue",Date:"2026-03-10"),
            (CustIdx:0, Items:new[]{(11,8),(2,10)},      Status:"draft",  Date:"2026-03-20"),
            (CustIdx:1, Items:new[]{(0,30),(3,100)},     Status:"paid",   Date:"2026-04-05"),
            (CustIdx:2, Items:new[]{(4,50),(5,20)},      Status:"sent",   Date:"2026-04-10"),
            (CustIdx:3, Items:new[]{(6,5),(1,20)},       Status:"paid",   Date:"2026-04-15"),
            (CustIdx:4, Items:new[]{(10,15),(11,12)},    Status:"draft",  Date:"2026-04-20"),
        };

        int invoiceSeq = 1001;
        foreach (var inv in invoiceData)
        {
            var customer = customers[inv.CustIdx];
            var invoiceNumber = $"INV-{invoiceSeq++:D5}";
            var issueDate = DateOnly.Parse(inv.Date);
            var invoice = new Invoice
            {
                InvoiceNumber = invoiceNumber,
                CustomerId    = customer.Id,
                TaxRate       = 12,
                Status        = inv.Status,
                IssueDate     = issueDate,
                DueDate       = issueDate.AddDays(30),
                PaidDate      = inv.Status == "paid" ? issueDate.AddDays(10) : null,
                CreatedAt     = DateTime.Parse(inv.Date).ToUniversalTime(),
            };
            db.Invoices.Add(invoice);
            db.SaveChanges();

            decimal subtotal = 0;
            foreach (var (pIdx, qty) in inv.Items)
            {
                var product   = products[pIdx];
                var lineTotal = product.SellPrice * qty;
                db.InvoiceItems.Add(new InvoiceItem
                {
                    InvoiceId = invoice.Id, ProductId = product.Id,
                    Quantity  = qty, UnitPrice = product.SellPrice, Total = lineTotal,
                });
                product.Quantity -= qty;
                db.StockMovements.Add(new StockMovement
                {
                    ProductId = product.Id, Type = "out", Quantity = qty,
                    Reason = "Invoice sale", Reference = invoiceNumber,
                    CreatedAt = DateTime.Parse(inv.Date).ToUniversalTime(),
                });
                subtotal += lineTotal;
            }
            var taxAmt = subtotal * (invoice.TaxRate / 100);
            invoice.Subtotal  = subtotal;
            invoice.TaxAmount = taxAmt;
            invoice.Total     = subtotal + taxAmt;
            db.SaveChanges();
        }

        // ─── Suppliers ───────────────────────────────────
        var suppliers = new List<Supplier>
        {
            new() { Name="TechSource Global",       Email="supply@techsource.com",    Phone="+63-2-8666-0101", City="Manila",      ContactPerson="James Wong",   TaxId="SUP-TIN-001" },
            new() { Name="OfficeMax Philippines",   Email="orders@officemax.ph",      Phone="+63-917-666-0102",City="Quezon City", ContactPerson="Maria Santos", TaxId="SUP-TIN-002" },
            new() { Name="FurniPro Distributors",   Email="sales@furnipro.com",       Phone="+63-2-8666-0103", City="Makati",      ContactPerson="Chen Liu",     TaxId="SUP-TIN-003" },
            new() { Name="CleanCo Supplies",        Email="info@cleancosupp.ph",      Phone="+63-918-666-0104",City="Cebu City",   ContactPerson="Ana Reyes",    TaxId="SUP-TIN-004" },
            new() { Name="Pacific Electronics Co.", Email="procurement@pacificec.com",Phone="+63-2-8666-0105", City="Manila",      ContactPerson="Robert Cruz",  TaxId="SUP-TIN-005" },
        };
        db.Suppliers.AddRange(suppliers);
        db.SaveChanges();

        // ─── Purchase Orders ─────────────────────────────
        var poData = new[]
        {
            (SupIdx:0, Items:new[]{(0,200,7.50m),(1,100,12.00m)},  Status:"received", Date:"2026-02-10"),
            (SupIdx:1, Items:new[]{(3,1000,2.50m),(4,500,1.20m)},  Status:"received", Date:"2026-03-01"),
            (SupIdx:2, Items:new[]{(6,20,80.00m),(7,10,160.00m)},  Status:"ordered",  Date:"2026-04-01"),
            (SupIdx:3, Items:new[]{(8,500,1.50m),(9,300,2.80m)},   Status:"draft",    Date:"2026-04-18"),
            (SupIdx:4, Items:new[]{(2,50,22.00m),(10,40,15.00m)},  Status:"ordered",  Date:"2026-04-20"),
        };
        int poSeq = 5001;
        foreach (var po in poData)
        {
            var supplier = suppliers[po.SupIdx];
            var poNumber = $"PO-{poSeq++:D5}";
            var orderDate = DateOnly.Parse(po.Date);
            var purchaseOrder = new PurchaseOrder
            {
                PoNumber     = poNumber,
                SupplierId   = supplier.Id,
                Status       = po.Status,
                OrderDate    = orderDate,
                ExpectedDate = orderDate.AddDays(14),
                ReceivedDate = po.Status == "received" ? orderDate.AddDays(12) : null,
                CreatedAt    = DateTime.Parse(po.Date).ToUniversalTime(),
            };
            db.PurchaseOrders.Add(purchaseOrder);
            db.SaveChanges();

            decimal subtotal = 0;
            foreach (var (pIdx, qty, unitCost) in po.Items)
            {
                var product   = products[pIdx];
                var lineTotal = unitCost * qty;
                db.PurchaseOrderItems.Add(new PurchaseOrderItem
                {
                    PurchaseOrderId = purchaseOrder.Id, ProductId = product.Id,
                    Quantity = qty, ReceivedQty = po.Status == "received" ? qty : 0,
                    UnitCost = unitCost, Total = lineTotal,
                });
                if (po.Status == "received")
                {
                    product.Quantity += qty;
                    db.StockMovements.Add(new StockMovement
                    {
                        ProductId = product.Id, Type = "in", Quantity = qty,
                        Reason = "Purchase order received", Reference = poNumber,
                        CreatedAt = DateTime.Parse(po.Date).ToUniversalTime(),
                    });
                }
                subtotal += lineTotal;
            }
            purchaseOrder.Subtotal  = subtotal;
            purchaseOrder.TaxAmount = 0;
            purchaseOrder.Total     = subtotal;
            db.SaveChanges();
        }

        // ─── Expenses ────────────────────────────────────
        var expenses = new List<Expense>
        {
            new() { Category="Rent",        Description="Office space rent - Jan",    Amount=45000m,  Date=DateOnly.Parse("2026-01-01"), Vendor="Makati Business Center",  PaymentMethod="bank_transfer" },
            new() { Category="Utilities",   Description="Electricity bill - Jan",     Amount=8200m,   Date=DateOnly.Parse("2026-01-05"), Vendor="Meralco",                 PaymentMethod="bank_transfer" },
            new() { Category="Salaries",    Description="Staff payroll - Jan",        Amount=120000m, Date=DateOnly.Parse("2026-01-15"), Vendor="Payroll",                 PaymentMethod="bank_transfer" },
            new() { Category="Marketing",   Description="Social media advertising",   Amount=15000m,  Date=DateOnly.Parse("2026-01-20"), Vendor="Meta Ads",                PaymentMethod="credit_card" },
            new() { Category="Rent",        Description="Office space rent - Feb",    Amount=45000m,  Date=DateOnly.Parse("2026-02-01"), Vendor="Makati Business Center",  PaymentMethod="bank_transfer" },
            new() { Category="Utilities",   Description="Electricity bill - Feb",     Amount=7800m,   Date=DateOnly.Parse("2026-02-05"), Vendor="Meralco",                 PaymentMethod="bank_transfer" },
            new() { Category="Salaries",    Description="Staff payroll - Feb",        Amount=120000m, Date=DateOnly.Parse("2026-02-15"), Vendor="Payroll",                 PaymentMethod="bank_transfer" },
            new() { Category="Logistics",   Description="Courier & delivery fees",    Amount=4500m,   Date=DateOnly.Parse("2026-02-20"), Vendor="LBC Express",             PaymentMethod="cash" },
            new() { Category="Rent",        Description="Office space rent - Mar",    Amount=45000m,  Date=DateOnly.Parse("2026-03-01"), Vendor="Makati Business Center",  PaymentMethod="bank_transfer" },
            new() { Category="Utilities",   Description="Internet & phone - Mar",     Amount=3200m,   Date=DateOnly.Parse("2026-03-05"), Vendor="PLDT",                    PaymentMethod="bank_transfer" },
            new() { Category="Salaries",    Description="Staff payroll - Mar",        Amount=120000m, Date=DateOnly.Parse("2026-03-15"), Vendor="Payroll",                 PaymentMethod="bank_transfer" },
            new() { Category="Maintenance", Description="Office equipment repair",    Amount=6500m,   Date=DateOnly.Parse("2026-03-22"), Vendor="TechFix Services",        PaymentMethod="cash" },
            new() { Category="Rent",        Description="Office space rent - Apr",    Amount=45000m,  Date=DateOnly.Parse("2026-04-01"), Vendor="Makati Business Center",  PaymentMethod="bank_transfer" },
            new() { Category="Marketing",   Description="Trade show participation",   Amount=22000m,  Date=DateOnly.Parse("2026-04-05"), Vendor="PHILEX Events",           PaymentMethod="check" },
            new() { Category="Salaries",    Description="Staff payroll - Apr",        Amount=120000m, Date=DateOnly.Parse("2026-04-15"), Vendor="Payroll",                 PaymentMethod="bank_transfer" },
            new() { Category="Utilities",   Description="Electricity bill - Apr",     Amount=9100m,   Date=DateOnly.Parse("2026-04-05"), Vendor="Meralco",                 PaymentMethod="bank_transfer" },
        };
        db.Expenses.AddRange(expenses);
        db.SaveChanges();

    }

    private static void SeedUsers(AppDbContext db)
    {
        // Always ensure root user exists
        if (!db.AppUsers.Any(u => u.Username == "root"))
        {
            var (rh, rs) = PasswordHasher.Hash("root");
            db.AppUsers.Add(new AppUser
            {
                Name="Root Administrator", Email="root@workingprototype.com",
                Username="root", PasswordHash=rh, PasswordSalt=rs,
                Role="admin", Department="System", Phone="+63-917-000-0000",
                IsActive=true, CreatedAt=DateTime.UtcNow,
            });
            db.SaveChanges();
        }

        // Seed demo users only on a fresh DB
        if (db.AppUsers.Count() > 1) return;

        (string, string) H(string p) => PasswordHasher.Hash(p);
        var (h1, s1) = H("changeme"); var (h2, s2) = H("changeme"); var (h3, s3) = H("changeme");
        var (h4, s4) = H("changeme"); var (h5, s5) = H("changeme"); var (h6, s6) = H("changeme");
        var demoUsers = new List<AppUser>
        {
            new() { Name="Nelson Reyes",    Email="nelson.reyes@company.com",  Username="nelson",  PasswordHash=h1, PasswordSalt=s1, Role="admin",   Department="Management",  Phone="+63-917-100-0001", IsActive=true,  CreatedAt=DateTime.UtcNow.AddMonths(-6) },
            new() { Name="Maria Santos",    Email="maria.santos@company.com",  Username="maria",   PasswordHash=h2, PasswordSalt=s2, Role="manager", Department="Sales",       Phone="+63-917-100-0002", IsActive=true,  CreatedAt=DateTime.UtcNow.AddMonths(-5) },
            new() { Name="Juan Cruz",       Email="juan.cruz@company.com",     Username="juan",    PasswordHash=h3, PasswordSalt=s3, Role="manager", Department="Purchasing",  Phone="+63-917-100-0003", IsActive=true,  CreatedAt=DateTime.UtcNow.AddMonths(-5) },
            new() { Name="Ana Dela Cruz",   Email="ana.delacruz@company.com",  Username="ana",     PasswordHash=h4, PasswordSalt=s4, Role="staff",   Department="Finance",     Phone="+63-917-100-0004", IsActive=true,  CreatedAt=DateTime.UtcNow.AddMonths(-4) },
            new() { Name="Pedro Bautista",  Email="pedro.bautista@company.com",Username="pedro",   PasswordHash=h5, PasswordSalt=s5, Role="staff",   Department="Warehouse",   Phone="+63-917-100-0005", IsActive=true,  CreatedAt=DateTime.UtcNow.AddMonths(-3) },
            new() { Name="Rosa Garcia",     Email="rosa.garcia@company.com",   Username="rosa",    PasswordHash=h6, PasswordSalt=s6, Role="staff",   Department="Sales",       Phone="+63-917-100-0006", IsActive=false, CreatedAt=DateTime.UtcNow.AddMonths(-2) },
        };
        db.AppUsers.AddRange(demoUsers);
        db.SaveChanges();
    }
}
