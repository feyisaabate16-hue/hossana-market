'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Heart, PlusSquare, User } from 'lucide-react'
import { useLanguage } from '../lib/Providers'

export function BottomNav({ isAdmin }: { isAdmin?: boolean }) {
  const pathname = usePathname()
  const { t } = useLanguage()

  const navItems = [
    { name: t.home, href: '/', icon: Home },
    { name: t.search, href: '/search', icon: Search },
    { name: t.saved, href: '/saved', icon: Heart },
    { name: t.post, href: '/post', icon: PlusSquare },
    { name: t.profile, href: isAdmin ? '/admin' : '/profile', icon: User },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] flex justify-center w-full pointer-events-none">
      <nav className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 flex justify-around items-center pt-2 pb-4 shadow-[0_-4px_10px_rgba(0,0,0,0.1)] pointer-events-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full py-1 transition-all duration-300 ${
                isActive
                  ? 'text-blue-600 dark:text-blue-500 scale-110'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} className="mb-1" />
              <span className="text-[10px] font-bold tracking-wide">{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}