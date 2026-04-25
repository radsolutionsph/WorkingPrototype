# WorkingPrototype ERP

Full-stack ERP system: **.NET 8 Web API + React/TypeScript + PostgreSQL**

## One-time setup

### 1. Install prerequisites
- **.NET 8 SDK** → [dotnet.microsoft.com/download/dotnet/8.0](https://dotnet.microsoft.com/download/dotnet/8.0)
- **Node.js 18+** → [nodejs.org](https://nodejs.org) (LTS)
- **PostgreSQL 15+** → [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)

### 2. Run automated setup
```
# Windows
setup.bat

# macOS/Linux
chmod +x setup.sh start-app.sh && ./setup.sh
```

The script will: check prerequisites, create the database, restore NuGet packages, create EF Core migration, and verify the frontend.

## Running the app

```
# Windows
start-app.bat

# macOS/Linux
./start-app.sh
```

Opens **http://localhost:5173** automatically.

Or run manually in two terminals:
```
Terminal 1: cd backend  && dotnet run       → localhost:5000
Terminal 2: cd frontend && npm run dev      → localhost:5173
```

Swagger API docs: **http://localhost:5000/swagger**

## What's included

| Module | Features |
|--------|----------|
| Dashboard | KPIs, revenue chart, top products/customers |
| Inventory | CRUD, SKU tracking, low stock alerts, search |
| Customers | CRUD, contact details, Tax ID, invoice history |
| Invoices | Multi-item, auto tax (12% VAT), lifecycle management |
| Stock | Automatic deduction on sales, manual adjustments |
| Reports | Revenue by month, valuation by category, margins |

## Project structure

```
working-prototype-full/
├── backend/                        # .NET 8 Web API
│   ├── Controllers/
│   │   ├── ProductsController.cs
│   │   ├── CustomersController.cs
│   │   ├── InvoicesController.cs
│   │   ├── StockController.cs
│   │   └── ReportsController.cs
│   ├── Models/
│   │   ├── Entities.cs             # Product, Customer, Invoice, etc.
│   │   └── Dtos.cs                 # Request DTOs
│   ├── Data/
│   │   ├── AppDbContext.cs         # EF Core context
│   │   └── DbSeeder.cs            # Sample data seeder
│   ├── Program.cs                  # App entry + config
│   ├── appsettings.json
│   └── WorkingPrototypeApi.csproj
│
├── frontend/                       # React + TypeScript + Vite
│   ├── src/
│   │   ├── App.tsx                 # Full ERP UI
│   │   ├── main.tsx
│   │   ├── api/client.ts
│   │   └── types/erp.ts
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── setup.bat / setup.sh            # One-time setup
├── start-app.bat / start-app.sh    # Launch both servers
└── README.md
```

## Tech stack
- **Backend:** .NET 8 Web API, Entity Framework Core 8, Npgsql
- **Frontend:** React 18, TypeScript, Vite
- **Database:** PostgreSQL 15+ with EF Core migrations
- **API:** RESTful JSON (snake_case), Swagger/OpenAPI, 20+ endpoints
