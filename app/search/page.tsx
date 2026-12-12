import { Suspense } from 'react'
import { unstable_noStore as noStore } from 'next/cache'
import Link from 'next/link'
import prisma from '../lib/prisma'
import { MapPin, Clock, Search } from 'lucide-react'
import { ImageCarousel } from '../components/ImageCarousel'

function timeAgo(date: Date) {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m ago";
  return "Just now";
}

async function SearchResults({ query }: { query?: string }) {
  noStore()

  if (!query) {
    return (
      <div className="text-center py-20 px-4">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-xl font-bold text-white mb-2">What are you looking for?</h2>
        <p className="text-slate-400">Type something above to find houses, cars, phones, and more.</p>
      </div>
    )
  }

  const listings = await prisma.listing.findMany({
    where: {
      status: 'APPROVED',
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } }
      ]
    },
    orderBy: { createdAt: 'desc' }
  })

  if (listings.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <div className="text-4xl mb-4">📭</div>
        <h3 className="text-white font-bold text-lg mb-1">No results found for "{query}"</h3>
        <p className="text-slate-400 text-sm">Try using different keywords or checking your spelling.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 px-4 pb-8">
      <p className="text-sm text-slate-400 mb-2">Found {listings.length} results</p>
      {listings.map((listing) => {
        const displayImages = listing.images && listing.images.length > 0 
          ? listing.images 
          : (listing.imageUrl ? [listing.imageUrl] : [])

        return (
          <Link href={`/listing/${listing.id}`} key={listing.id} className="block bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm">
            <ImageCarousel images={displayImages} />
            <div className="p-4">
              <h3 className="font-bold text-lg text-white truncate mb-1">{listing.title}</h3>
              <p className="text-xl font-black text-blue-500 mb-3">
                {listing.price.toLocaleString()} <span className="text-xs text-slate-400 font-semibold">ETB</span>
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-700 pt-3">
                <span className="flex items-center gap-1"><MapPin size={12} /> {listing.location}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {timeAgo(listing.createdAt)}</span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = params.q;

  return (
    <div className="py-4">
      <div className="px-4 mb-6">
        {/* THE SEARCH BUTTON IS NOW ADDED HERE */}
        <form action="/search" method="GET" className="flex items-center gap-2">
          <div className="relative flex-1">
            <input 
              type="text" 
              name="q" 
              defaultValue={query || ''} 
              placeholder="Search..." 
              className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors" 
            />
            <Search size={18} className="absolute left-3 top-3.5 text-slate-400" />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 active:scale-95 transition-all">
            Search
          </button>
        </form>
      </div>

      <Suspense fallback={<p className="px-4 text-sm text-slate-400">Searching...</p>}>
        <SearchResults query={query} />
      </Suspense>
    </div>
  )
}