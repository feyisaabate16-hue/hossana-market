import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import prisma from '../lib/prisma' // <-- FIXED PATH (One dot up)

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.role !== 'ADMIN') redirect('/')

  return (
    <div className="fixed inset-0 z-[100] flex flex-col md:flex-row h-screen bg-[#071426] overflow-hidden text-white">
      
      {/* MOBILE TOP NAVIGATION (Visible on phones) */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto p-4 border-b border-slate-800 scrollbar-hide bg-[#10243B] flex-shrink-0">
        <Link href="/admin" className="whitespace-nowrap px-4 py-2 rounded-lg bg-slate-800 text-sm font-bold hover:bg-slate-700">📊 Dashboard</Link>
        <Link href="/admin/categories" className="whitespace-nowrap px-4 py-2 rounded-lg bg-slate-800 text-sm font-bold hover:bg-slate-700">📁 Categories</Link>
        <Link href="/admin/listings" className="whitespace-nowrap px-4 py-2 rounded-lg bg-blue-600 text-sm font-bold hover:bg-blue-700">🏠 Listings</Link>
        <Link href="/admin/users" className="whitespace-nowrap px-4 py-2 rounded-lg bg-slate-800 text-sm font-bold hover:bg-slate-700">👥 Users</Link>
        <Link href="/admin/settings" className="whitespace-nowrap px-4 py-2 rounded-lg bg-slate-800 text-sm font-bold hover:bg-slate-700">⚙️ Settings</Link>
        <Link href="/" className="whitespace-nowrap px-4 py-2 rounded-lg bg-slate-800 text-sm font-bold hover:bg-slate-700">← Site</Link>
      </div>

      {/* DESKTOP SIDEBAR (Visible on PC) */}
      <aside className="w-64 bg-[#10243B] border-r border-slate-800 flex-col hidden md:flex flex-shrink-0">
        <div className="h-16 flex items-center justify-center border-b border-slate-800">
          <h1 className="text-xl font-bold text-blue-500">Hossana Admin</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin" className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors">📊 Dashboard Overview</Link>
          <Link href="/admin/categories" className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors">📁 Category Manager</Link>
          <Link href="/admin/listings" className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors">🏠 Listing Moderation</Link>
          <Link href="/admin/users" className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors">👥 User Management</Link>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <Link href="/" className="block text-center px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold transition-all">← Back to Site</Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-[#10243B] border-b border-slate-800 flex items-center justify-between px-6 flex-shrink-0">
          <h2 className="text-lg font-bold text-white">Admin Panel</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400 hidden sm:inline">Logged in as <b>{user.name || 'Admin'}</b></span>
            <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
              {user.name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#071426]">
          {children}
        </div>
      </main>
    </div>
  )
}