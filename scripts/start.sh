#!/bin/bash

# RSS English Reader - Start Script
# This script starts both backend and web servers

set -e

echo "🚀 Starting RSS English Reader..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[0;33m'
NC='\033[0m' # No Color

# Ports
WEB_PORT=7788
BACKEND_PORT=7789

# Function to kill process on port
kill_port() {
    local port=$1
    local pid=$(lsof -ti :$port 2>/dev/null)
    if [ -n "$pid" ]; then
        echo -e "${YELLOW}⚠ Port $port is in use (PID: $pid), stopping...${NC}"
        kill -9 $pid 2>/dev/null
        sleep 1
        echo -e "${GREEN}✓ Port $port freed${NC}"
    fi
}

# Kill existing processes on ports
kill_port $BACKEND_PORT
kill_port $WEB_PORT

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID $WEB_PID 2>/dev/null
    wait $BACKEND_PID $WEB_PID 2>/dev/null
    echo -e "${GREEN}✓ Servers stopped${NC}"
    exit 0
}

# Set trap for cleanup
trap cleanup SIGINT SIGTERM

# Start Backend
echo -e "${BLUE}📦 Starting Backend Server...${NC}"
cd backend
npm run start:dev &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start Web
echo -e "${BLUE}📦 Starting Web Server...${NC}"
cd web
npm run dev -- -p $WEB_PORT &
WEB_PID=$!
cd ..

echo ""
echo -e "${GREEN}✅ Servers started!${NC}"
echo ""
echo "========================================="
echo "🌐 Web Interface: http://localhost:$WEB_PORT"
echo "🔧 Backend API:   http://localhost:$BACKEND_PORT"
echo "========================================="
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Wait for background processes
wait
