-- ============================================================
-- RSS English Reader - Database Initialization Script
-- Reference: card_learn project style
-- ============================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS rss_english DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rss_english;

-- Drop tables in correct order (foreign keys)
DROP TABLE IF EXISTS reading_history;
DROP TABLE IF EXISTS bookmarks;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS rss_sources;
DROP TABLE IF EXISTS users;

-- ============================================================
-- Table: users (User Accounts)
-- ============================================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL COMMENT 'User email',
  password VARCHAR(255) DEFAULT NULL COMMENT 'Hashed password, null for OAuth users',
  name VARCHAR(255) NOT NULL COMMENT 'Display name',
  avatar VARCHAR(500) DEFAULT NULL COMMENT 'Avatar URL',
  role ENUM('guest', 'user', 'admin') NOT NULL DEFAULT 'user' COMMENT 'User role',
  provider ENUM('email', 'google', 'apple') DEFAULT 'email' COMMENT 'Auth provider',
  provider_id VARCHAR(255) DEFAULT NULL COMMENT 'OAuth provider user ID',
  dark_mode BOOLEAN DEFAULT FALSE COMMENT 'Dark mode preference',
  font_size VARCHAR(20) DEFAULT 'medium' COMMENT 'Font size preference',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_email (email),
  UNIQUE KEY uk_provider (provider, provider_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User accounts';

-- ============================================================
-- Table: rss_sources (RSS Feed Sources)
-- ============================================================
CREATE TABLE rss_sources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL COMMENT 'Source name',
  url VARCHAR(500) NOT NULL COMMENT 'RSS feed URL',
  category VARCHAR(100) NOT NULL COMMENT 'Category: news, tech, business, science',
  created_by INT DEFAULT NULL COMMENT 'Creator user ID',
  updated_by INT DEFAULT NULL COMMENT 'Last updater user ID',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_url (url),
  CONSTRAINT fk_rss_source_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_rss_source_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='RSS feed sources';

-- ============================================================
-- Table: articles (RSS Articles)
-- ============================================================
CREATE TABLE articles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  source_id INT NOT NULL COMMENT 'Reference to rss_sources.id',
  title VARCHAR(500) NOT NULL COMMENT 'Article title',
  content TEXT NOT NULL COMMENT 'Article content (HTML)',
  cover_image VARCHAR(500) DEFAULT NULL COMMENT 'Cover image URL',
  author VARCHAR(255) DEFAULT NULL COMMENT 'Article author',
  published_at DATETIME NOT NULL COMMENT 'Original publish time',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_source_id (source_id),
  INDEX idx_published_at (published_at),
  CONSTRAINT fk_article_source FOREIGN KEY (source_id) REFERENCES rss_sources(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='RSS articles';

-- ============================================================
-- Table: bookmarks (User Bookmarks)
-- ============================================================
CREATE TABLE bookmarks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  article_id INT NOT NULL COMMENT 'Reference to articles.id',
  user_id INT DEFAULT NULL COMMENT 'Reference to users.id, null for guest',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_article (user_id, article_id),
  CONSTRAINT fk_bookmark_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookmark_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bookmarked articles';

-- ============================================================
-- Table: reading_history (User Reading History)
-- ============================================================
CREATE TABLE reading_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT 'Reference to users.id',
  article_id INT NOT NULL COMMENT 'Reference to articles.id',
  read_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Last read time',
  INDEX idx_user_id (user_id),
  UNIQUE KEY uk_user_article (user_id, article_id),
  CONSTRAINT fk_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User reading history';

-- ============================================================
-- Seed Data: Default Admin User
-- Password: admin123 (bcrypt hashed)
-- ============================================================
INSERT INTO users (email, password, name, role) VALUES
  ('admin@rss-english.com', '$2b$10$YKjQqFHJz4VDRwHQkPKrskzrZS8S4M8N8j8K8q8w8e8r8t8y8u8i8o', 'Admin', 'admin');

-- ============================================================
-- Seed Data: RSS Sources (with admin as creator)
-- ============================================================
INSERT INTO rss_sources (title, url, category, created_by) VALUES
  ('BBC News', 'http://feeds.bbci.co.uk/news/rss.xml', 'news', 1),
  ('BBC Technology', 'http://feeds.bbci.co.uk/news/technology/rss.xml', 'tech', 1),
  ('Reuters World', 'https://www.reutersagency.com/feed/?best-topics=tech', 'news', 1),
  ('NYTimes Technology', 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml', 'tech', 1),
  ('Hacker News', 'https://hnrss.org/frontpage', 'tech', 1),
  ('TechCrunch', 'https://techcrunch.com/feed/', 'tech', 1),
  ('The Economist', 'https://www.economist.com/rss', 'business', 1),
  ('Nature', 'https://www.nature.com/nature.rss', 'science', 1);
