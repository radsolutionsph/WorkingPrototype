#!/bin/bash
echo "Starting WorkingPrototype ERP (.NET 8)..."
echo ""

cd backend
dotnet run &
DOTNET_PID=$!
echo "  .NET API started (PID: $DOTNET_PID) → http://localhost:5000"
cd ..

sleep 4

cd frontend
npm run dev &
REACT_PID=$!
echo "  React frontend started (PID: $REACT_PID) → http://localhost:5173"
cd ..

sleep 3
if command -v xdg-open &>/dev/null; then xdg-open http://localhost:5173
elif command -v open &>/dev/null; then open http://localhost:5173; fi

echo ""
echo "  API:      http://localhost:5000"
echo "  Swagger:  http://localhost:5000/swagger"
echo "  Frontend: http://localhost:5173"
echo ""
echo "  Press Ctrl+C to stop both."
trap "kill $DOTNET_PID $REACT_PID 2>/dev/null; exit" INT TERM
wait
