using Microsoft.EntityFrameworkCore;
using WorkingPrototypeApi.Models;

namespace WorkingPrototypeApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Product>           Products           => Set<Product>();
    public DbSet<Customer>          Customers          => Set<Customer>();
    public DbSet<Invoice>           Invoices           => Set<Invoice>();
    public DbSet<InvoiceItem>       InvoiceItems       => Set<InvoiceItem>();
    public DbSet<StockMovement>     StockMovements     => Set<StockMovement>();
    public DbSet<Supplier>          Suppliers          => Set<Supplier>();
    public DbSet<PurchaseOrder>     PurchaseOrders     => Set<PurchaseOrder>();
    public DbSet<PurchaseOrderItem> PurchaseOrderItems => Set<PurchaseOrderItem>();
    public DbSet<Expense>           Expenses           => Set<Expense>();
    public DbSet<AppUser>           AppUsers           => Set<AppUser>();
    public DbSet<UserSession>       UserSessions       => Set<UserSession>();
    public DbSet<Store>             Stores             => Set<Store>();
    public DbSet<TaxGroup>          TaxGroups          => Set<TaxGroup>();
    public DbSet<FuelGrade>         FuelGrades         => Set<FuelGrade>();
    public DbSet<Department>        Departments        => Set<Department>();
    public DbSet<FamilyClass>       FamilyClasses      => Set<FamilyClass>();
    public DbSet<Register>          Registers          => Set<Register>();

    protected override void OnModelCreating(ModelBuilder m)
    {
        // Unique indexes
        m.Entity<Product>().HasIndex(p => p.Sku).IsUnique();
        m.Entity<Product>().HasIndex(p => p.Category);
        m.Entity<Invoice>().HasIndex(i => i.InvoiceNumber).IsUnique();
        m.Entity<Invoice>().HasIndex(i => i.Status);
        m.Entity<PurchaseOrder>().HasIndex(po => po.PoNumber).IsUnique();
        m.Entity<AppUser>().HasIndex(u => u.Email).IsUnique();
        m.Entity<AppUser>().HasIndex(u => u.Username).IsUnique();
        m.Entity<UserSession>().HasIndex(s => s.TokenHash).IsUnique();
        m.Entity<TaxGroup>().HasIndex(x => x.Code).IsUnique();
        m.Entity<FuelGrade>().HasIndex(x => x.Code).IsUnique();
        m.Entity<Department>().HasIndex(x => x.Code).IsUnique();
        m.Entity<FamilyClass>().HasIndex(x => new { x.CodeType, x.UserValue }).IsUnique();
        m.Entity<Register>().HasIndex(x => new { x.StoreId, x.RegisterNo }).IsUnique();
        m.Entity<Register>()
            .HasOne(r => r.Store).WithMany(s => s.Registers)
            .HasForeignKey(r => r.StoreId).OnDelete(DeleteBehavior.Cascade);

        m.Entity<UserSession>()
            .HasOne(s => s.User).WithMany(u => u.Sessions)
            .HasForeignKey(s => s.UserId).OnDelete(DeleteBehavior.Cascade);

        // Invoice relationships
        m.Entity<Invoice>()
            .HasOne(i => i.Customer).WithMany(c => c.Invoices)
            .HasForeignKey(i => i.CustomerId).OnDelete(DeleteBehavior.Cascade);

        m.Entity<InvoiceItem>()
            .HasOne(ii => ii.Invoice).WithMany(i => i.Items)
            .HasForeignKey(ii => ii.InvoiceId).OnDelete(DeleteBehavior.Cascade);

        m.Entity<InvoiceItem>()
            .HasOne(ii => ii.Product).WithMany(p => p.InvoiceItems)
            .HasForeignKey(ii => ii.ProductId).OnDelete(DeleteBehavior.Restrict);

        m.Entity<StockMovement>()
            .HasOne(sm => sm.Product).WithMany(p => p.StockMovements)
            .HasForeignKey(sm => sm.ProductId).OnDelete(DeleteBehavior.Cascade);

        // Purchase order relationships
        m.Entity<PurchaseOrder>()
            .HasOne(po => po.Supplier).WithMany(s => s.PurchaseOrders)
            .HasForeignKey(po => po.SupplierId).OnDelete(DeleteBehavior.Restrict);

        m.Entity<PurchaseOrderItem>()
            .HasOne(poi => poi.PurchaseOrder).WithMany(po => po.Items)
            .HasForeignKey(poi => poi.PurchaseOrderId).OnDelete(DeleteBehavior.Cascade);

        m.Entity<PurchaseOrderItem>()
            .HasOne(poi => poi.Product).WithMany(p => p.PurchaseOrderItems)
            .HasForeignKey(poi => poi.ProductId).OnDelete(DeleteBehavior.Restrict);

        // Snake_case column mapping
        foreach (var entity in m.Model.GetEntityTypes())
        {
            entity.SetTableName(ToSnake(entity.GetTableName()!));
            foreach (var prop in entity.GetProperties())
                prop.SetColumnName(ToSnake(prop.GetColumnName()));
            foreach (var key in entity.GetKeys())
                key.SetName(ToSnake(key.GetName()!));
            foreach (var fk in entity.GetForeignKeys())
                fk.SetConstraintName(ToSnake(fk.GetConstraintName()!));
            foreach (var idx in entity.GetIndexes())
                idx.SetDatabaseName(ToSnake(idx.GetDatabaseName()!));
        }
    }

    private static string ToSnake(string name)
        => string.Concat(name.Select((c, i) =>
            i > 0 && char.IsUpper(c) && !char.IsUpper(name[i - 1])
                ? $"_{c}" : $"{c}")).ToLower();
}
