# RSS English Reader

A premium English RSS reader with beautiful typography and immersive reading experience.

## Features

- 📰 RSS feed aggregation from top sources (BBC, Reuters, NYTimes, etc.)
- 📖 Beautiful reading experience with Apple-inspired design
- 🌙 Dark mode support
- 🔖 Bookmark articles
- 📱 iOS app with SwiftUI
- 🎨 Premium typography and animations

## Tech Stack

### Backend
- **NestJS** - Node.js framework
- **Prisma** - Database ORM
- **MySQL** - Database

### Web
- **Next.js** - React framework
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Component library
- **Framer Motion** - Animations

### iOS
- **SwiftUI** - Native iOS framework

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+
- Xcode 15+ (for iOS)

### Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd rss-english

# Run setup script
./scripts/setup.sh

# Configure database
# Edit backend/.env with your MySQL credentials

# Run database migrations
cd backend
npx prisma migrate dev

# Seed RSS sources
cd ..
./scripts/seed.sh

# Start development servers
./scripts/start.sh
```

### Access
- **Web**: http://localhost:3000
- **API**: http://localhost:3001

## Project Structure

```
rss-english/
├── backend/          # NestJS API server
│   ├── src/
│   │   ├── rss/      # RSS feed module
│   │   ├── article/  # Article module
│   │   └── bookmark/ # Bookmark module
│   └── prisma/       # Database schema
├── web/              # Next.js web app
│   └── src/
│       ├── app/      # Pages
│       └── components/ # React components
├── ios/              # SwiftUI iOS app
│   └── RSSReader/
│       ├── Views/    # SwiftUI views
│       ├── Models/   # Data models
│       └── Services/ # API services
└── scripts/          # Utility scripts
```

## API Endpoints

### Articles
- `GET /api/articles` - List articles (with pagination)
- `GET /api/articles/:id` - Get article details
- `GET /api/articles/recent` - Get recent articles
- `GET /api/articles/categories` - Get categories
- `GET /api/articles/category/:category` - Get articles by category

### RSS Sources
- `GET /api/rss/sources` - List RSS sources
- `POST /api/rss/sources` - Add RSS source
- `DELETE /api/rss/sources/:id` - Delete RSS source
- `POST /api/rss/fetch` - Trigger RSS fetch

### Bookmarks
- `GET /api/bookmarks` - List bookmarks
- `POST /api/bookmarks/:articleId` - Add bookmark
- `DELETE /api/bookmarks/:articleId` - Remove bookmark

## Design Philosophy

This product focuses on:
- **Reading experience** over feature complexity
- **Typography** and visual quality
- **Immersive** reading with minimal distractions
- **Premium feel** similar to Apple News and Medium

## License

MIT
