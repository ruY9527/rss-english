#!/bin/bash

# RSS English Reader - Setup Script
# Sets up the development environment

set -e

echo "🚀 Setting up RSS English Reader..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Find mysql binary
MYSQL=$(which mysql 2>/dev/null || echo "/opt/homebrew/Cellar/mysql-client@8.0/8.0.42/bin/mysql")
MYSQL_CMD="$MYSQL -u root -p123456 -h 127.0.0.1"

echo -e "${GREEN}✓ MySQL client found${NC}"
echo ""

# Step 1: Create database and tables
echo "📦 [1/4] Creating database and tables..."
$MYSQL_CMD < sql/rss_english_init.sql 2>/dev/null
echo -e "${GREEN}✓ Database and tables created${NC}"
echo ""

# Step 2: Seed RSS sources
echo "📦 [2/4] Seeding RSS sources..."
bash scripts/seed.sh
echo ""

# Step 3: Install backend dependencies
echo "📦 [3/4] Installing backend dependencies..."
cd backend
npm install
cd ..
echo -e "${GREEN}✓ Backend dependencies installed${NC}"
echo ""

# Step 4: Install web dependencies
echo "📦 [4/4] Installing web dependencies..."
cd web
npm install
cd ..
echo -e "${GREEN}✓ Web dependencies installed${NC}"
echo ""

echo "========================================="
echo -e "${GREEN}✅ Setup complete!${NC}"
echo "========================================="
echo ""
echo "To start development:"
echo "  ./scripts/start.sh"
echo ""
echo "Or start individually:"
echo "  Backend: cd backend && npm run start:dev"
echo "  Web:     cd web && npm run dev"
