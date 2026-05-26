'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Bookmark, Clock, ArrowLeft, Sun, Moon, Type, ExternalLink } from 'lucide-react'
import { formatDate, fetchApi } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'

interface ArticleDetailProps {
  article: {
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
  onClose: () => void
}

export default function ArticleDetail({ article, onClose }: ArticleDetailProps) {
  const { language, t } = useLanguage()
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium')

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    // Check bookmark status on mount
    fetchApi<boolean>(`/bookmarks/check/${article.id}`)
      .then(setIsBookmarked)
      .catch(() => {})
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [article.id])

  const toggleBookmark = async () => {
    try {
      if (isBookmarked) {
        await fetchApi(`/bookmarks/${article.id}`, { method: 'DELETE' })
      } else {
        await fetchApi(`/bookmarks/${article.id}`, { method: 'POST' })
      }
      setIsBookmarked(!isBookmarked)
    } catch (error) {
      console.error('Failed to toggle bookmark:', error)
    }
  }

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-base'
      case 'medium': return 'text-lg'
      case 'large': return 'text-xl'
      default: return 'text-lg'
    }
  }

  const cycleFontSize = () => {
    const sizes: Array<'small' | 'medium' | 'large'> = ['small', 'medium', 'large']
    const currentIndex = sizes.indexOf(fontSize)
    setFontSize(sizes[(currentIndex + 1) % sizes.length])
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Article Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`relative ml-auto w-full max-w-4xl h-full overflow-y-auto ${
          isDarkMode ? 'bg-gray-900' : 'bg-white'
        }`}
      >
        {/* Top Bar */}
        <div className={`sticky top-0 z-10 flex items-center justify-between px-8 py-4 ${
          isDarkMode ? 'bg-gray-900/95' : 'bg-white/95'
        } backdrop-blur-md border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-100'}`}>
          <button
            onClick={onClose}
            className={`flex items-center gap-2 text-sm font-medium ${
              isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'
            } transition-colors`}
          >
            <ArrowLeft size={18} />
            {t.articleDetail.back}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              onClick={cycleFontSize}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Type size={20} />
            </button>

            <button
              onClick={toggleBookmark}
              className={`p-2 rounded-lg transition-colors ${
                isBookmarked
                  ? 'text-yellow-500 hover:text-yellow-600'
                  : isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Bookmark size={20} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Cover Image */}
        {article.coverImage && (
          <div className="relative h-80 overflow-hidden">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-t ${
              isDarkMode ? 'from-gray-900' : 'from-white'
            } to-transparent`} />
          </div>
        )}

        {/* Content */}
        <div className="px-8 py-12">
          {/* Category Badge */}
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-block px-4 py-1.5 bg-[var(--accent)] text-white text-sm font-medium rounded-full mb-6"
          >
            {article.source.category}
          </motion.span>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`text-4xl md:text-5xl font-bold tracking-tight leading-tight mb-6 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}
          >
            {article.title}
          </motion.h1>

          {/* Meta */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-4 mb-10"
          >
            <span className={`text-base font-medium ${
              isDarkMode ? 'text-blue-400' : 'text-[var(--accent)]'
            }`}>
              {article.source.title}
            </span>
            <span className={isDarkMode ? 'text-gray-600' : 'text-gray-300'}>·</span>
            <div className={`flex items-center gap-1.5 text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <Clock size={16} />
              <span>{formatDate(article.publishedAt, language)}</span>
            </div>
            {article.author && (
              <>
                <span className={isDarkMode ? 'text-gray-600' : 'text-gray-300'}>·</span>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {t.articleDetail.byAuthor.replace('{name}', article.author || '')}
                </span>
              </>
            )}
          </motion.div>

          {/* Article Content */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className={`article-content max-w-[720px] mx-auto ${getFontSizeClass()} ${
              isDarkMode ? 'text-gray-300' : 'text-gray-800'
            }`}
          >
            <div dangerouslySetInnerHTML={{ __html: article.content }} />

            {/* Read Full Article Button */}
            {article.url && (
              <div className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-700">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                    isDarkMode
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-[var(--accent)] hover:opacity-90 text-white'
                  }`}
                >
                  <ExternalLink size={18} />
                  {t.articleDetail.readFullArticle}
                </a>
                <p className={`mt-3 text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  {article.url}
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
