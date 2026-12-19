import { notFound } from 'next/navigation'
import Link from 'next/link'
import prisma from '../../lib/prisma'
import { MapPin, Phone, Clock, ArrowLeft } from 'lucide-react'
import { ImageCarousel } from '../../components/ImageCarousel'

function timeAgo(date: Date) {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000)
  let interval = seconds / 31536000
  if (interval > 1) return Math.floor(interval) + 'y ago'
  interval = seconds / 2592000
  if (interval > 1) return Math.floor(interval) + 'mo ago'
  interval = seconds / 86400
  if (interval > 1) return Math.floor(interval) + 'd ago'
  interval = seconds / 3600
  if (interval > 1) return Math.floor(interval) + 'h ago'
  interval = seconds / 60
  if (interval > 1) return Math.floor(interval) + 'm ago'
  return 'Just now'
}

export default async function ListingDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const listing = await prisma.listing.findUnique({ where: { id } })
  if (!listing) notFound()

  const displayImages =
    listing.images && listing.images.length > 0
      ? listing.images
      : listing.imageUrl
      ? [listing.imageUrl]
      : []

  // ✅ Normalize phone to international format (251XXXXXXXXX)
  const cleanPhone = listing.phone.replace(/\D/g, '')
  const phoneIntl = cleanPhone.startsWith('251')
    ? cleanPhone
    : '251' + cleanPhone.slice(-9)

  return (
    <div className="pb-36">
      <header className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur-md px-4 py-3 border-b border-slate-800 flex items-center gap-3">
        <Link href="/" className="text-blue-500 font-bold flex items-center gap-1">
          <ArrowLeft size={20} /> Back
        </Link>
      </header>

      <div className="p-4 space-y-6">
        <ImageCarousel images={displayImages} />

        <div>
          <h2 className="text-2xl font-black text-white">{listing.title}</h2>
          <p className="text-3xl font-extrabold text-blue-500 mt-2">
            {listing.price.toLocaleString()}{' '}
            <span className="text-sm font-semibold text-slate-400">ETB</span>
          </p>
          <div className="flex items-center gap-4 text-sm text-slate-400 mt-3">
            <span className="flex items-center gap-1">
              <MapPin size={16} /> {listing.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={16} /> {timeAgo(listing.createdAt)}
            </span>
          </div>
        </div>

        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <h3 className="font-bold text-white mb-2">Description</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            {listing.description || 'No description provided.'}
          </p>
        </div>

        <div className="bg-yellow-900/20 border border-yellow-800/50 rounded-xl p-3 text-xs text-yellow-300">
          ⚠️ Always inspect the item and meet in person before paying. Hossana Market does not process payments.
        </div>
      </div>

      <div className="fixed bottom-16 w-full max-w-md bg-slate-900 border-t border-slate-800 p-4 flex gap-2 z-40">
        {listing.status === 'SOLD' ? (
          <div className="w-full text-center py-3 font-bold text-slate-400 bg-slate-800 rounded-xl">
            This item has been sold
          </div>
        ) : (
          <>
            <a
              href={`tel:${listing.phone}`}
              className="flex-1 rounded-xl bg-green-600 py-3 text-center font-bold text-white shadow-sm hover:bg-green-700 active:scale-95 transition-all"
            >
              📞 Call
            </a>
            <a
              href={`https://wa.me/${phoneIntl}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 rounded-xl bg-[#25D366] py-3 text-center font-bold text-white shadow-sm hover:bg-[#20b858] active:scale-95 transition-all"
            >
              💬 WhatsApp
            </a>
            <a
              href={`https://t.me/+${phoneIntl}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 rounded-xl bg-[#0088cc] py-3 text-center font-bold text-white shadow-sm hover:bg-[#0077b3] active:scale-95 transition-all"
            >
              ✈️ Telegram
            </a>
          </>
        )}
      </div>
    </div>
  )
}