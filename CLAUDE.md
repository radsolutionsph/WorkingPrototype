# WorkingPrototype ERP

Full-stack ERP prototype translating functionality from a legacy ExtJS i21 ERP. Stack: ASP.NET Core 8 API + React 18 (Vite + TypeScript) + PostgreSQL via EF Core.

## Working style

- No play-by-play. Don't narrate each step or summarize what was just done. Just do the task.
- Conserve tokens. Skip preambles, recaps, and reassurances. Short answers, minimal output, no filler.

## Layout

- `backend/` — ASP.NET Core 8 Web API (`WorkingPrototypeApi`)
  - `Controllers/` — one controller per resource (`InvoicesController`, `RegistersController`, `StoresController`, etc.)
  - `Models/Entities.cs` — EF entities (one file)
  - `Models/Dtos.cs` — request DTOs (one file)
  - `Data/AppDbContext.cs` — DbContext, indexes, FKs, snake_case mapping
  - `Migrations/` — `dotnet ef migrations add <Name>` then `dotnet ef database update`
  - `Services/AuthMiddleware.cs` — bearer-token gate on `/api/*` (login + health excluded)
  - `Services/ChatService.cs` — Anthropic chat for the in-app assistant
- `frontend/` — Vite + React + TypeScript
  - `src/api/client.ts` — fetch wrapper, per-resource APIs, token store, 401 handler
  - `src/pages/` — one page per nav item (`Dashboard`, `Sales`, `Inventory`, `Store`, `Registers`, …)
  - `src/pages/StoreSetup.tsx` — generic `SetupCrudPage` reused for Tax groups, Fuel grades, Departments, Family & class
  - `src/components/ui.tsx` — shared `Btn`, `Modal`, `TableWrap`, etc.
  - `src/theme.tsx` — `useT()` token-based theming (light/dark)

## Run

```sh
# Backend (port 5050)
cd backend
ASPNETCORE_ENVIRONMENT=Development dotnet run --urls=http://localhost:5050

# Frontend (port 5173, proxies /api → :5050)
cd frontend
npm run dev
```

Default login: `root` / `root`. PostgreSQL connection in `backend/appsettings.json` (`Host=localhost;Database=working_prototype;Username=postgres;Password=postgres`).

## Conventions that bite

**Casing on the wire is snake_case both directions.** `Program.cs` sets `JsonNamingPolicy.SnakeCaseLower`. `PropertyNameCaseInsensitive = true` only ignores letter case — it does *not* bridge `userValue` ↔ `user_value`. Frontend forms must POST snake_case keys (`customer_id`, `code_type`, `is_active`); responses come back snake_case and must be read snake_case. Forms that send camelCase silently fail required-field validation on multi-word fields.

**Never return raw EF entities from controllers that have nav properties.** `ReferenceHandler.IgnoreCycles` only nulls cycles along the current path — shared instances (e.g. one `Customer` referenced by N invoices) re-expand each visit and blow past `MaxDepth`. Project to flat anonymous shapes in the LINQ query (see `InvoicesController.Index/Show/Store`). The `MaxDepth = 128` in `Program.cs` is a safety net, not a license to return graphs.

**EF column/table names are auto-snake_cased** in `AppDbContext.OnModelCreating` via `ToSnake`. Don't add `[Column("…")]` attributes — let the convention do it. Composite unique indexes (e.g. `(StoreId, RegisterNo)`) and FK delete behavior are declared there too.

**Migrations are checked in.** After changing entities run `dotnet ef migrations add <Name>` then `dotnet ef database update`. Don't hand-edit applied migration files.

**Auth is bearer-token via header, stored in `localStorage` under `wp_auth_token`.** The frontend client throws on 401 and clears the token; `setOn401` lets the app react. All `/api/*` routes require it except `/api/auth/login` and `/api/health`.

**Build workflow on Windows:** if `dotnet build` fails with "file is being used by another process" the API is still running — kill it first (`taskkill /F /PID <pid>` for the listener on :5050) before rebuilding. `dotnet run --no-build` after a successful build avoids the race.

**Frontend nav remounts on click.** `App.tsx` keys the page on `${page}-${navTick}` and bumps `navTick` on every sidebar click, so re-clicking the active tab resets the page's internal view state (e.g. returns `StorePage` to its hub).
