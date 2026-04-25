#!/bin/bash
set -e

echo ""
echo "  ======================================================"
echo "   WorkingPrototype ERP - Setup (.NET 8)"
echo "  ======================================================"
echo ""

echo "[1/6] Checking prerequisites..."
command -v dotnet >/dev/null 2>&1 || { echo "ERROR: .NET SDK not found. Install from https://dotnet.microsoft.com/download/dotnet/8.0"; exit 1; }
echo "  [OK] .NET $(dotnet --version)"
command -v node >/dev/null 2>&1 || { echo "ERROR: Node.js not found."; exit 1; }
echo "  [OK] Node $(node -v)"
command -v psql >/dev/null 2>&1 || { echo "ERROR: PostgreSQL not found."; exit 1; }
echo "  [OK] PostgreSQL found"
echo ""

read -sp "  Enter PostgreSQL password for 'postgres': " PGPW
echo ""
echo ""

echo "[2/6] Creating database..."
PGPASSWORD=$PGPW psql -U postgres -c "CREATE DATABASE working_prototype;" 2>/dev/null || echo "  Database may already exist"
echo "  [OK] Database ready"
echo ""

echo "[3/6] Updating connection string..."
cd backend
if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' "s/Password=/Password=$PGPW/" appsettings.json
else
    sed -i "s/Password=/Password=$PGPW/" appsettings.json
fi
echo "  [OK] Connection string set"
echo ""

echo "[4/6] Restoring .NET packages..."
dotnet restore --quiet
dotnet tool install --global dotnet-ef 2>/dev/null || true
dotnet ef migrations add InitialCreate 2>/dev/null || true
echo "  [OK] Packages restored"
echo ""
cd ..

echo "[5/6] Checking frontend..."
cd frontend
[ -d node_modules ] || npm install --silent
cd ..

echo "[6/6] Done!"
echo ""
echo "  ======================================================"
echo "   SETUP COMPLETE!"
echo "  ======================================================"
echo ""
echo "  Run:  ./start-app.sh"
echo "  Or:   Terminal 1: cd backend  && dotnet run"
echo "        Terminal 2: cd frontend && npm run dev"
echo ""
echo "  Frontend: http://localhost:5173"
echo "  Swagger:  http://localhost:5000/swagger"
echo ""
