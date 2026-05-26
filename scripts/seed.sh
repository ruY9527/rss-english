#!/bin/bash

# RSS English Reader - Seed Script
# Seeds the database with initial RSS sources via MySQL

set -e

echo "🌱 Seeding RSS Sources..."

# Colors
GREEN='\033[0;32m'
NC='\033[0m' # No Color

# Find mysql binary
MYSQL=$(which mysql 2>/dev/null || echo "/opt/homebrew/Cellar/mysql-client@8.0/8.0.42/bin/mysql")
MYSQL_CMD="$MYSQL -u root -p123456 -h 127.0.0.1 rss_english"

# Insert seed data
$MYSQL_CMD -e "
INSERT INTO rss_sources (title, url, category) VALUES
  ('BBC News', 'http://feeds.bbci.co.uk/news/rss.xml', 'news'),
  ('BBC Technology', 'http://feeds.bbci.co.uk/news/technology/rss.xml', 'tech'),
  ('Reuters World', 'https://www.reutersagency.com/feed/?best-topics=tech', 'news'),
  ('NYTimes Technology', 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml', 'tech'),
  ('Hacker News', 'https://hnrss.org/frontpage', 'tech'),
  ('TechCrunch', 'https://techcrunch.com/feed/', 'tech'),
  ('The Economist', 'https://www.economist.com/rss', 'business'),
  ('Nature', 'https://www.nature.com/nature.rss', 'science')
ON DUPLICATE KEY UPDATE title=VALUES(title);
"

echo -e "${GREEN}✓ RSS sources seeded successfully!${NC}"
echo ""
echo "Sources added:"
$MYSQL_CMD -e "SELECT id, title, category FROM rss_sources;"
echo ""
echo "To fetch initial articles, start the backend and run:"
echo "  curl -X POST http://localhost:7789/api/rss/fetch"
