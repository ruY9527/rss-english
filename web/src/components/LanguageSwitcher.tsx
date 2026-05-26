'use client'

import { Languages } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <Languages size={16} className="text-[var(--text-tertiary)]" />
      <div className="flex items-center bg-[var(--card-border)] rounded-lg p-0.5">
        <button
          onClick={() => setLanguage('en')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
            language === 'en'
              ? 'bg-[var(--accent)] text-white'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          EN
        </button>
        <button
          onClick={() => setLanguage('zh')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
            language === 'zh'
              ? 'bg-[var(--accent)] text-white'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          中文
        </button>
      </div>
    </div>
  )
}
