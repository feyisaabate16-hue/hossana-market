'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Heart, PlusSquare, User } from 'lucide-react'

export function BottomNav({ isAdmin }: { isAdmin?: boolean }) {
  const pathname = usePathname()

  const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Search', href: '/search', icon: Search },
    { name: 'Saved', href: '/saved', icon: Heart },
    { name: 'Post', href: '/post', icon: PlusSquare },
    // We point Profile to '/profile'. We will create this page later to redirect Admins.
    { name: 'Profile', href: '/profile', icon: User }, 
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 mx-auto w-full max-w-md bg-[#10243B] border-t border-[#071426] flex justify-around items-center pt-2 pb-safe z-[9999] shadow-[0_-4px_10px_rgba(0,0,0,0.3)]">
      {navItems.map((item) => {
        const isActive = pathname === item.href
        const Icon = item.icon

        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center w-full py-2 transition-all duration-300 ${
              isActive ? 'text-[#168BFF] scale-110' : 'text-[#A7B5C7] hover:text-white'
            }`}
          >
            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} className="mb-1" />
            <span className="text-[10px] font-bold tracking-wide">{item.name}</span>
          </Link>
        )
      })}
    </nav>
  )
}