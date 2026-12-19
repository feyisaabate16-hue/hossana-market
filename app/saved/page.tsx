import { Suspense } from 'react'
import { unstable_noStore as noStore } from 'next/cache'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import prisma from '../lib/prisma'
import { MapPin, Clock } from 'lucide-react'
import { ImageCarousel } from '../components/ImageCarousel'
import { translations, Language } from '../lib/i18n'

function timeAgo(date: Date, lang: Language) {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000)
  const isAm = lang === 'am'
  let interval = seconds / 31536000
  if (interval > 1) return Math.floor(interval) + (isAm ? ' ዓመት' : 'y ago')
  interval = seconds / 2592000
  if (interval > 1) return Math.floor(interval) + (isAm ? ' ወር' : 'mo ago')
  interval = seconds / 86400
  if (interval > 1) return Math.floor(interval) + (isAm ? ' ቀን' : 'd ago')
  interval = seconds / 3600
  if (interval > 1) return Math.floor(interval) + (isAm ? ' ሰዓት' : 'h ago')
  interval = seconds / 60
  if (interval > 1) return Math.floor(interval) + (isAm ? ' ደቂቃ' : 'm ago')
  return isAm ? 'አሁን' : 'Just now'
}

async function SavedListings({
  t,
  lang,
}: {
  t: typeof translations['en']
  lang: Language
}) {
  noStore()
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  const listings = await prisma.listing.findMany({
    where: {
      status: 'APPROVED',
      likes: {
        some: {
          userId: userId,
          type: 'LIKE',
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (listings.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <div className="text-6xl mb-4">🤍</div>
        <h2 className="text-xl font-bold text-white mb-2">{t.noSaved}</h2>
        <p className="text-slate-400">{t.noSavedHint}</p>
        <Link
          href="/"
          className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all"
        >
          {t.exploreListings}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4 px-4 pb-8">
      {listings.map((listing) => {
        const displayImages =
          listing.images && listing.images.length > 0
            ? listing.images
            : listing.imageUrl
            ? [listing.imageUrl]
            : []

        return (
          <Link
            href={`/listing/${listing.id}`}
            key={listing.id}
            className="block bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm"
          >
            <ImageCarousel images={displayImages} />
            <div className="p-4">
              <h3 className="font-bold text-lg text-white truncate mb-1">{listing.title}</h3>
              <p className="text-xl font-black text-blue-500 mb-3">
                {listing.price.toLocaleString()}{' '}
                <span className="text-xs text-slate-400 font-semibold">ETB</span>
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-700 pt-3">
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> {listing.location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {timeAgo(listing.createdAt, lang)}
                </span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default async function SavedPage() {
  const cookieStore = await cookies()
  const lang = (cookieStore.get('lang')?.value as Language) || 'en'
  const t = translations[lang]

  return (
    <div className="py-4">
      <div className="px-4 mb-6">
        <h1 className="text-2xl font-black text-white mb-1">{t.savedItems}</h1>
        <p className="text-slate-400 text-sm">{t.savedSubtitle}</p>
      </div>
      <Suspense fallback={<p className="px-4 text-sm text-slate-400">{t.loadingSaved}</p>}>
        <SavedListings t={t} lang={lang} />
      </Suspense>
    </div>
  )
}