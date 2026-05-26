'use client'

import { motion } from 'framer-motion'
import { Clock, Bookmark } from 'lucide-react'
import { formatDate, extractExcerpt, getImageUrl } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'

interface FeedCardProps {
  article: {
    id: number
    title: string
    content: string
    coverImage: string | null
    author: string | null
    publishedAt: string
    source: {
      title: string
      category: string
    }
  }
  onClick: () => void
}

export default function FeedCard({ article, onClick }: FeedCardProps) {
  const { language, t } = useLanguage()

  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group cursor-pointer bg-[var(--card-bg)] rounded-2xl overflow-hidden border border-[var(--card-border)] hover:border-[var(--accent)] transition-all duration-300 hover:shadow-lg"
    >
      {/* Cover Image */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={getImageUrl(article.coverImage)}
          alt={article.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.src = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-medium rounded-full">
            {article.source.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Source & Time */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-medium text-[var(--accent)]">
            {article.source.title}
          </span>
          <span className="text-[var(--text-tertiary)]">·</span>
          <div className="flex items-center gap-1 text-sm text-[var(--text-tertiary)]">
            <Clock size={14} />
            <span>{formatDate(article.publishedAt, language)}</span>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-lg font-semibold text-[var(--text-primary)] line-clamp-2 group-hover:text-[var(--accent)] transition-colors">
          {article.title}
        </h2>

        {/* Excerpt */}
        <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2">
          {extractExcerpt(article.content)}
        </p>

        {/* Author */}
        {article.author && (
          <div className="mt-4 pt-4 border-t border-[var(--card-border)]">
            <p className="text-sm text-[var(--text-tertiary)]">
              {t.feedCard.byAuthor.replace('{name}', article.author || '')}
            </p>
          </div>
        )}
      </div>
    </motion.article>
  )
}
