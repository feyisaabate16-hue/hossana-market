import { cookies } from 'next/headers'
import prisma from '../lib/prisma'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShieldCheck, LogOut, Edit, CheckCircle, Trash2 } from 'lucide-react'
import { markAsSold, deleteListing } from '../actions/user-actions'
import { logout } from '../actions/auth-actions'
import { translations, Language } from '../lib/i18n'

export default async function ProfilePage() {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  const lang = (cookieStore.get('lang')?.value as Language) || 'en'
  const t = translations[lang]

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { listings: { orderBy: { createdAt: 'desc' } } },
  })
  if (!user) redirect('/login')

  return (
    <div className="p-6 pb-24">
      <h1 className="text-2xl font-bold text-white mb-6">{t.myProfile}</h1>

      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {user.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="text-white font-bold text-lg">{user.name || 'User'}</p>
            <p className="text-slate-400">{user.phone}</p>
            <p className="text-slate-500 text-sm mt-1">
              {t.role}: {user.role}
            </p>
          </div>
        </div>

        {user.role === 'ADMIN' && (
          <Link
            href="/admin"
            className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-3 rounded-xl font-bold mb-3 shadow-md hover:bg-blue-700 transition-all"
          >
            <ShieldCheck size={20} /> {t.adminDashboard}
          </Link>
        )}

        <form action={logout}>
          <button
            type="submit"
            className="flex items-center justify-center gap-2 w-full bg-slate-900 text-red-500 border border-slate-700 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all"
          >
            <LogOut size={20} /> {t.logoutBtn}
          </button>
        </form>
      </div>

      <h2 className="text-xl font-bold text-white mb-4">
        {t.myListings} ({user.listings.length})
      </h2>

      {user.listings.length === 0 ? (
        <div className="text-center py-10 bg-slate-800 rounded-xl border border-slate-700">
          <p className="text-slate-400 mb-4">{t.noListingsYet}</p>
          <Link
            href="/post"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700"
          >
            {t.postNow}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {user.listings.map((listing) => (
            <div key={listing.id} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-white">{listing.title}</h3>
                  <p className="text-sm text-blue-400 font-semibold">
                    {listing.price.toLocaleString()} ETB
                  </p>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-bold rounded-full
                    ${
                      listing.status === 'APPROVED'
                        ? 'bg-green-900/30 text-green-400'
                        : listing.status === 'PENDING'
                        ? 'bg-orange-900/30 text-orange-400'
                        : listing.status === 'SOLD'
                        ? 'bg-slate-700 text-slate-300'
                        : 'bg-red-900/30 text-red-400'
                    }`}
                >
                  {listing.status}
                </span>
              </div>

              <div className="flex gap-2">
                {listing.status !== 'SOLD' && (
                  <>
                    <Link
                      href={`/profile/edit/${listing.id}`}
                      className="flex-1 flex items-center justify-center gap-1 bg-slate-700 text-white py-2 rounded-lg text-sm font-semibold hover:bg-slate-600"
                    >
                      <Edit size={16} /> {t.editPrice}
                    </Link>
                    <form
                      action={async () => {
                        'use server'
                        await markAsSold(listing.id)
                      }}
                      className="flex-1"
                    >
                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-1 bg-blue-900/50 text-blue-400 py-2 rounded-lg text-sm font-semibold hover:bg-blue-900"
                      >
                        <CheckCircle size={16} /> {t.markSold}
                      </button>
                    </form>
                  </>
                )}
                <form
                  action={async () => {
                    'use server'
                    await deleteListing(listing.id)
                  }}
                >
                  <button
                    type="submit"
                    className="px-3 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/60 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}