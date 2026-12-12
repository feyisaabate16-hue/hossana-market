'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Moon, Sun, Languages, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLanguage } from '../lib/Providers'

export function Header() {
  const { lang, setLang, t } = useLanguage()
  const [mounted, setMounted] = useState(false)
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    setMounted(true)
    document.documentElement.classList.add('dark')
  }, [])

  const toggleTheme = () => {
    const newDark = !isDark
    setIsDark(newDark)
    if (newDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md px-4 py-3 border-b border-slate-800 flex items-center justify-between">
      
      <Link href="/" className="flex items-center gap-2">
        <div className="relative h-8 w-28 rounded-lg overflow-hidden">
          <Image 
            src="/logo.jpg" 
            alt="Hossana Market" 
            fill 
            sizes="112px"
            priority
            className="object-cover object-center mix-blend-lighten" 
          />
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <button 
          onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
          className="p-2 rounded-full text-slate-400 hover:text-white transition-colors"
        >
          <Languages size={20} />
        </button>

        {mounted && (
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        )}

        <Link 
          href="/post" 
          className="ml-2 flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 active:scale-95 transition-all"
        >
          <Plus size={16} />
          <span>Post</span>
        </Link>
      </div>
    </header>
  )
}