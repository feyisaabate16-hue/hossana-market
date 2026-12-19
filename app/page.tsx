import { Suspense } from 'react'
import { unstable_noStore as noStore, revalidatePath } from 'next/cache'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import prisma from './lib/prisma'
import { MapPin, ArrowRight, Heart, ThumbsDown, Flame, Clock, Search } from 'lucide-react'
import { Prisma } from '@prisma/client'
import { translations, Language } from './lib/i18n'
import { ImageCarousel } from './components/ImageCarousel'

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

async function toggleReaction(listingId: string, type: 'LIKE' | 'DISLIKE') {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) redirect('/login')

  try {
    const existing = await prisma.like.findUnique({
      where: { userId_listingId: { userId, listingId } }
    })

    if (existing) {
      if ((existing as any).type === type) {
        await prisma.$executeRaw`DELETE FROM "Like" WHERE id = ${existing.id}`
      } else {
        await prisma.$executeRaw`UPDATE "Like" SET type = ${type} WHERE id = ${existing.id}`
      }
    } else {
      const newId = crypto.randomUUID()
      await prisma.$executeRaw`INSERT INTO "Like" (id, "userId", "listingId", type, "createdAt") VALUES (${newId}, ${userId}, ${listingId}, ${type}, NOW())`
    }
  } catch (error) {
    console.error('Reaction error:', error)
  }
  revalidatePath('/')
}

async function CategoryPills({ currentCategory, t }: { currentCategory?: string; t: typeof translations['en'] }) {
  noStore()
  const categories = await prisma.category.findMany({ where: { isActive: true } })

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide px-4">
      <Link
        href="/"
        className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-all border ${
          !currentCategory
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
        }`}
      >
        {t.all}
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/?category=${cat.id}`}
          className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-all border flex items-center gap-1.5 ${
            currentCategory === cat.id
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
          }`}
        >
          {cat.icon && <span className="text-base leading-none">{cat.icon}</span>}
          {cat.name}
        </Link>
      ))}
    </div>
  )
}

async function ListingFeed({
  search,
  category,
  currentUserId,
  sort,
  t,
  lang,
}: {
  search?: string
  category?: string
  currentUserId?: string
  sort?: string
  t: typeof translations['en']
  lang: Language
}) {
  noStore()

  const whereClause: any = { status: 'APPROVED' }
  if (search) whereClause.title = { contains: search, mode: 'insensitive' }
  if (category) whereClause.categoryId = category

  const listings = await prisma.listing.findMany({ where: whereClause })

  let allReactions: any[] = []
  if (listings.length > 0) {
    const listingIds = listings.map((l) => l.id)
    allReactions = await prisma.$queryRaw`SELECT * FROM "Like" WHERE "listingId" IN (${Prisma.join(listingIds)})`
  }

  let processedListings = listings.map((listing) => {
    const reactions = allReactions.filter((r) => r.listingId === listing.id)
    const likeCount = reactions.filter((r) => r.type === 'LIKE').length
    const dislikeCount = reactions.filter((r) => r.type === 'DISLIKE').length
    const userReaction = currentUserId ? reactions.find((r) => r.userId === currentUserId)?.type : null
    return { ...listing, likeCount, dislikeCount, userReaction }
  })

  if (sort === 'trending') {
    processedListings.sort((a, b) => b.likeCount - a.likeCount)
  } else {
    processedListings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  if (processedListings.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <div className="text-4xl mb-4">📭</div>
        <h3 className="text-white font-bold text-lg mb-1">{t.noListings}</h3>
        <p className="text-slate-400 text-sm">{t.noListingsHint}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 px-4 pb-8">
      {processedListings.map((listing) => {
        const displayImages =
          listing.images && listing.images.length > 0
            ? listing.images
            : listing.imageUrl
            ? [listing.imageUrl]
            : []

        return (
          <div
            key={listing.id}
            className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm"
          >
            <Link href={`/listing/${listing.id}`} className="block relative">
              <ImageCarousel images={displayImages} />
            </Link>

            <div className="p-4">
              <Link href={`/listing/${listing.id}`}>
                <h3 className="font-bold text-lg text-white truncate mb-1">{listing.title}</h3>
              </Link>

              <div className="flex items-center justify-between mb-3">
                <p className="text-xl font-black text-blue-500">
                  {listing.price.toLocaleString()}{' '}
                  <span className="text-xs text-slate-400 font-semibold">ETB</span>
                </p>

                <div className="flex items-center gap-1.5">
                  <form action={toggleReaction.bind(null, listing.id, 'LIKE')}>
                    <button
                      type="submit"
                      className={`flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-bold transition-all ${
                        listing.userReaction === 'LIKE'
                          ? 'text-white bg-red-500 border-red-500'
                          : 'text-slate-400 border-slate-700 bg-slate-900'
                      }`}
                    >
                      <Heart size={14} className={listing.userReaction === 'LIKE' ? 'fill-current' : ''} />
                      {listing.likeCount > 0 && listing.likeCount}
                    </button>
                  </form>
                  <form action={toggleReaction.bind(null, listing.id, 'DISLIKE')}>
                    <button
                      type="submit"
                      className={`flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-bold transition-all ${
                        listing.userReaction === 'DISLIKE'
                          ? 'text-white bg-slate-600 border-slate-600'
                          : 'text-slate-400 border-slate-700 bg-slate-900'
                      }`}
                    >
                      <ThumbsDown size={14} className={listing.userReaction === 'DISLIKE' ? 'fill-current' : ''} />
                      {listing.dislikeCount > 0 && listing.dislikeCount}
                    </button>
                  </form>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-700 pt-3">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> {listing.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {timeAgo(listing.createdAt, lang)}
                  </span>
                </div>
                <Link
                  href={`/listing/${listing.id}`}
                  className="text-blue-500 font-bold flex items-center gap-1"
                >
                  {t.view} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; sort?: string }>
}) {
  const params = await searchParams
  const search = params.search
  const category = params.category
  const sort = params.sort || 'fresh'

  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const lang = (cookieStore.get('lang')?.value as Language) || 'en'
  const t = translations[lang]

  let currentUser = null
  if (userId) {
    currentUser = await prisma.user.findUnique({ where: { id: userId } })
  }

  return (
    <div className="py-4 space-y-6">
      <div className="px-4">
        <form action="/" method="GET" className="relative flex items-center">
          <input
            type="text"
            name="search"
            defaultValue={search || ''}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors"
          />
          <Search size={18} className="absolute left-3 text-slate-400" />
        </form>
      </div>

      <div>
        <h2 className="mb-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
          {t.categories}
        </h2>
        <Suspense fallback={<p className="px-4 text-sm text-slate-400">{t.loading}</p>}>
          <CategoryPills currentCategory={category} t={t} />
        </Suspense>
      </div>

      <div>
        <div className="px-4 flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white tracking-wide">
            {search ? t.searchResults : t.discover}
          </h2>
          <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
            <Link
              href={`/?sort=fresh${category ? `&category=${category}` : ''}${search ? `&search=${search}` : ''}`}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                sort === 'fresh' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock size={14} /> {t.fresh}
            </Link>
            <Link
              href={`/?sort=trending${category ? `&category=${category}` : ''}${search ? `&search=${search}` : ''}`}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                sort === 'trending' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame size={14} /> {t.trending}
            </Link>
          </div>
        </div>

        <Suspense fallback={<p className="px-4 text-sm text-slate-400">{t.loading}</p>}>
          <ListingFeed
            search={search}
            category={category}
            currentUserId={currentUser?.id}
            sort={sort}
            t={t}
            lang={lang}
          />
        </Suspense>
      </div>
    </div>
  )
}