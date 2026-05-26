'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '@/components/Sidebar'
import FeedCard from '@/components/FeedCard'
import ArticleDetail from '@/components/ArticleDetail'
import { fetchApi } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'

interface Article {
  id: number
  title: string
  url: string | null
  content: string
  coverImage: string | null
  author: string | null
  publishedAt: string
  source: {
    title: string
    category: string
  }
}

interface ArticleResponse {
  articles: Article[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function Home() {
  const { t } = useLanguage()
  const [articles, setArticles] = useState<Article[]>([])
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const categoryNames: Record<string, string> = {
    news: t.sidebar.categories.news,
    tech: t.sidebar.categories.tech,
    business: t.sidebar.categories.business,
    science: t.sidebar.categories.science,
  }

  useEffect(() => {
    fetchArticles()
  }, [selectedCategory])

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const path = selectedCategory
        ? `/articles/category/${selectedCategory}`
        : '/articles?limit=30'
      const data = await fetchApi<Article[] | ArticleResponse>(path)
      const articleList = Array.isArray(data) ? data : data.articles || []
      setArticles(articleList)
    } catch (error) {
      console.error('Failed to fetch articles:', error)
      setArticles([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <Sidebar
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <div className="max-w-7xl mx-auto px-8 py-12">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="text-4xl font-bold text-[var(--text-primary)] tracking-tight">
              {selectedCategory ? categoryNames[selectedCategory] || selectedCategory : t.page.latest}
            </h1>
            <p className="mt-2 text-lg text-[var(--text-secondary)]">
              {t.page.premiumSubtitle}
            </p>
          </motion.header>

          {/* Articles Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-[var(--card-border)] rounded-2xl h-48 mb-4" />
                  <div className="bg-[var(--card-border)] rounded h-4 w-3/4 mb-2" />
                  <div className="bg-[var(--card-border)] rounded h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              <AnimatePresence mode="popLayout">
                {articles.map((article, index) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
                  >
                    <FeedCard
                      article={article}
                      onClick={() => setSelectedArticle(article)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {articles.length === 0 && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-xl text-[var(--text-secondary)]">
                {t.page.noArticles}
              </p>
              <p className="mt-2 text-[var(--text-tertiary)]">
                {t.page.noArticlesHint}
              </p>
            </motion.div>
          )}
        </div>
      </main>

      {/* Article Detail Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <ArticleDetail
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
