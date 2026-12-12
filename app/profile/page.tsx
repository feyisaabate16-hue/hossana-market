import { cookies } from 'next/headers'
import prisma from '../lib/prisma'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShieldCheck, LogOut } from 'lucide-react'

export default async function ProfilePage() {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) redirect('/login')

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">My Profile</h1>
      
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
            {user.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="text-white font-bold text-lg">{user.name || 'User'}</p>
            <p className="text-slate-400">{user.phone}</p>
          </div>
        </div>
        
        <div className="space-y-2 border-t border-slate-700 pt-4">
          <p className="text-slate-300 text-sm">Role: <span className="font-bold text-blue-400">{user.role}</span></p>
        </div>
      </div>

      {user.role === 'ADMIN' && (
        <Link 
          href="/admin" 
          className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-4 rounded-xl font-bold mb-4 shadow-lg hover:bg-blue-700 transition-all"
        >
          <ShieldCheck size={20} /> Go to Admin Dashboard
        </Link>
      )}

      <Link 
        href="/login" 
        className="flex items-center justify-center gap-2 w-full bg-slate-800 text-red-500 border border-slate-700 py-4 rounded-xl font-bold hover:bg-slate-700 transition-all"
      >
        <LogOut size={20} /> Logout
      </Link>
    </div>
  )
}