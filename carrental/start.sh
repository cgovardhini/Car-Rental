#!/bin/bash
# VeloRent — Car Rental App Startup Script

echo ""
echo "  ██╗   ██╗███████╗██╗      ██████╗ ██████╗ ███████╗███╗   ██╗████████╗"
echo "  ██║   ██║██╔════╝██║     ██╔═══██╗██╔══██╗██╔════╝████╗  ██║╚══██╔══╝"
echo "  ██║   ██║█████╗  ██║     ██║   ██║██████╔╝█████╗  ██╔██╗ ██║   ██║   "
echo "  ╚██╗ ██╔╝██╔══╝  ██║     ██║   ██║██╔══██╗██╔══╝  ██║╚██╗██║   ██║   "
echo "   ╚████╔╝ ███████╗███████╗╚██████╔╝██║  ██║███████╗██║ ╚████║   ██║   "
echo "    ╚═══╝  ╚══════╝╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝   ╚═╝   "
echo ""
echo "  Premium Car Rental System — React + Python FastAPI"
echo ""

# Install backend dependencies
echo "📦 Installing Python dependencies..."
cd backend
pip install -r requirements.txt -q --break-system-packages 2>/dev/null || pip install -r requirements.txt -q

# Start FastAPI backend
echo "🚀 Starting backend API on http://localhost:8000"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

echo ""
echo "✅ Backend running at: http://localhost:8000"
echo "📖 API docs at:        http://localhost:8000/docs"
echo ""
echo "🌐 Open frontend/index.html in your browser"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  DEFAULT CREDENTIALS"
echo "  User:  Register a new account"
echo "  Admin: ID=ADMIN  Password=ADMIN"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop the server"

wait $BACKEND_PID
