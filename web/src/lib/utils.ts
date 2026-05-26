import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export function getApiUrl(path: string): string {
  return `${API_URL}${path}`
}

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const headers: Record<string, string> = {
    ...(options?.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  if (options?.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(getApiUrl(path), {
    ...options,
    headers,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(error.message || `API error: ${res.status}`)
  }
  return res.json()
}

export function formatDate(dateString: string, locale: string = 'en'): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

  if (diffInHours < 1) {
    return locale === 'zh' ? '刚刚' : 'Just now'
  } else if (diffInHours < 24) {
    return locale === 'zh' ? `${diffInHours} 小时前` : `${diffInHours}h ago`
  } else if (diffInHours < 48) {
    return locale === 'zh' ? '昨天' : 'Yesterday'
  } else {
    if (locale === 'zh') {
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${month}月${day}日`
    }
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

export function extractExcerpt(content: string, maxLength: number = 150): string {
  const plainText = content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  return truncateText(plainText, maxLength)
}

export function getImageUrl(url: string | null | undefined): string {
  if (!url) return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800'
  return url
}
