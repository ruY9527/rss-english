'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bookmark, Clock, Rss, TrendingUp, Globe, LogIn, User, LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import LoginModal from './auth/LoginModal'
import LanguageSwitcher from './LanguageSwitcher'

interface SidebarProps {
  selectedCategory: string | null
  onCategorySelect: (category: string | null) => void
}

export default function Sidebar({ selectedCategory, onCategorySelect }: SidebarProps) {
  const { user, isAuthenticated, logout } = useAuth()
  const { t } = useLanguage()
  const [showLogin, setShowLogin] = useState(false)

  const categories = [
    { id: 'all', name: t.sidebar.categories.all, icon: Globe },
    { id: 'news', name: t.sidebar.categories.news, icon: Rss },
    { id: 'tech', name: t.sidebar.categories.tech, icon: TrendingUp },
    { id: 'business', name: t.sidebar.categories.business, icon: Bookmark },
    { id: 'science', name: t.sidebar.categories.science, icon: Clock },
  ]

  const handleCategoryClick = (categoryId: string) => {
    onCategorySelect(categoryId === 'all' ? null : categoryId)
  }

  return (
    <>
      <aside className="fixed left-0 top-0 h-screen w-64 bg-[var(--card-bg)] border-r border-[var(--card-border)] p-6 overflow-y-auto flex flex-col">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-10"
        >
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            {t.sidebar.title}
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-1">
            {t.sidebar.subtitle}
          </p>
        </motion.div>

        {/* Navigation */}
        <nav className="space-y-1 flex-1">
          {categories.map((category) => {
            const Icon = category.icon
            const isActive = category.id === 'all'
              ? selectedCategory === null
              : selectedCategory === category.id

            return (
              <motion.button
                key={category.id}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCategoryClick(category.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                  isActive
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--card-border)]'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{category.name}</span>
              </motion.button>
            )
          })}

          {isAuthenticated && (
            <motion.button
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors text-[var(--text-secondary)] hover:bg-[var(--card-border)]"
            >
              <Bookmark size={20} />
              <span className="font-medium">{t.sidebar.myBookmarks}</span>
            </motion.button>
          )}
        </nav>

        {/* User Section */}
        <div className="mt-auto pt-4 border-t border-[var(--card-border)]">
          {isAuthenticated ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-4 py-2">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-sm font-medium">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {user?.name}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] truncate">
                    {user?.email}
                  </p>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
              >
                <LogOut size={18} />
                <span>{t.sidebar.signOut}</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[var(--accent)] text-white rounded-xl hover:opacity-90 transition-opacity"
            >
              <LogIn size={18} />
              <span className="font-medium">{t.sidebar.signIn}</span>
            </button>
          )}
        </div>

        {/* Language Switcher & Info */}
        <div className="mt-4 space-y-2">
          <LanguageSwitcher />
          <div className="p-4 bg-[var(--card-border)] rounded-xl">
            <p className="text-xs text-[var(--text-tertiary)]">
              {t.sidebar.feedUpdateInfo}
            </p>
          </div>
        </div>
      </aside>

      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </>
  )
}
