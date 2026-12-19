import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import Link from 'next/link'

async function updateListingStatus(id: string, newStatus: string) {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error('Unauthorized')
  await prisma.listing.update({ where: { id }, data: { status: newStatus } })
  revalidatePath('/admin/listings')
  revalidatePath('/')
}

async function deleteListing(id: string) {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error('Unauthorized')
  await prisma.listing.delete({ where: { id } })
  revalidatePath('/admin/listings')
  revalidatePath('/')
}

export default async function ListingModeration() {
  const listings = await prisma.listing.findMany({
    include: { seller: true, category: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Listing Moderation</h1>
        <span className="bg-blue-900 text-blue-300 text-sm font-semibold px-3 py-1 rounded-full">
          Total: {listings.length}
        </span>
      </div>

      <div className="space-y-4">
        {listings.map((listing) => (
          <div key={listing.id} className="bg-[#10243B] rounded-xl border border-slate-800 p-4 space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-lg bg-slate-800 overflow-hidden flex-shrink-0">
                {listing.imageUrl ? (
                  <img src={listing.imageUrl} alt="img" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">No Img</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{listing.title}</p>
                <p className="text-xs text-slate-400">
                  {listing.category.name} • {listing.price.toLocaleString()} ETB
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Seller: {listing.seller.name || 'Unknown'} ({listing.seller.phone})
                </p>
              </div>
              <span
                className={`px-2 py-1 text-xs font-bold rounded-full flex-shrink-0
                  ${
                    listing.status === 'APPROVED'
                      ? 'bg-green-900/30 text-green-400'
                      : listing.status === 'REJECTED'
                      ? 'bg-red-900/30 text-red-400'
                      : listing.status === 'SOLD'
                      ? 'bg-slate-700 text-slate-300'
                      : 'bg-orange-900/30 text-orange-400'
                  }`}
              >
                {listing.status}
              </span>
            </div>

            {listing.transactionId && (
              <div className="bg-orange-950/30 border border-orange-900/50 rounded-lg p-3 space-y-2">
                <p className="text-xs font-bold text-orange-400 uppercase">Payment Verification</p>
                <p className="text-sm text-white">
                  <span className="text-slate-400">Transaction ID:</span> <b>{listing.transactionId}</b>
                </p>
                {listing.receiptUrl ? (
                  <a
                    href={listing.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-orange-700 transition-all"
                  >
                    🧾 View Receipt Screenshot
                  </a>
                ) : (
                  <p className="text-xs text-red-400">No receipt screenshot uploaded</p>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2 justify-end border-t border-slate-800 pt-3">
              <Link href={`/listing/${listing.id}`} target="_blank" className="px-4 py-2 text-sm font-bold text-blue-400 bg-blue-900/30 rounded-lg hover:bg-blue-900/50">
                View
              </Link>

              {listing.status !== 'APPROVED' && listing.status !== 'SOLD' && (
                <form action={async () => { 'use server'; await updateListingStatus(listing.id, 'APPROVED') }}>
                  <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-green-600 rounded-lg hover:bg-green-700">
                    ✓ Approve
                  </button>
                </form>
              )}

              {listing.status !== 'REJECTED' && listing.status !== 'SOLD' && (
                <form action={async () => { 'use server'; await updateListingStatus(listing.id, 'REJECTED') }}>
                  <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-orange-600 rounded-lg hover:bg-orange-700">
                    ✗ Reject
                  </button>
                </form>
              )}

              {listing.status === 'APPROVED' && (
                <form action={async () => { 'use server'; await updateListingStatus(listing.id, 'SOLD') }}>
                  <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-slate-700 rounded-lg hover:bg-slate-600">
                    Mark as Sold
                  </button>
                </form>
              )}

              <form action={async () => { 'use server'; await deleteListing(listing.id) }}>
                <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700">
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}

        {listings.length === 0 && (
          <div className="text-center py-10 bg-[#10243B] rounded-xl border border-slate-800">
            <p className="text-slate-400">No listings yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}