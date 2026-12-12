import prisma from '../../lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import Link from 'next/link'

async function updateListingStatus(id: string, newStatus: string) {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error("Unauthorized")

  await prisma.listing.update({
    where: { id },
    data: { status: newStatus }
  })

  revalidatePath('/admin/listings')
  revalidatePath('/')
}

async function deleteListing(id: string) {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error("Unauthorized")

  await prisma.listing.delete({ where: { id } })
  revalidatePath('/admin/listings')
  revalidatePath('/')
}

export default async function ListingModeration() {
  const listings = await prisma.listing.findMany({
    include: { seller: true, category: true },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Listing Moderation</h1>
        <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
          Total: {listings.length}
        </span>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-700">
              <tr>
                <th className="px-6 py-4 font-semibold">Item</th>
                <th className="px-6 py-4 font-semibold">Seller</th>
                <th className="px-6 py-4 font-semibold">Payment</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {listings.map((listing) => (
                <tr key={listing.id} className="hover:bg-gray-50">
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                         {listing.imageUrl ? (
                           <img src={listing.imageUrl} alt="img" className="w-full h-full object-cover" />
                         ) : (
                           <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                         )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{listing.title}</p>
                        <p className="text-xs text-gray-500">{listing.category.name}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{listing.seller.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500">{listing.seller.phone}</p>
                  </td>

                  <td className="px-6 py-4">
                    {listing.transactionId ? (
                      <div>
                        <p className="text-xs font-bold text-gray-800 mb-1">{listing.transactionId}</p>
                        {listing.receiptUrl ? (
                          <a href={listing.receiptUrl} target="_blank" rel="noreferrer" className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                            View Receipt 🧾
                          </a>
                        ) : (
                          <span className="text-xs text-red-500">No Receipt Img</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Free Post</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full 
                      ${listing.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                        listing.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 
                        listing.status === 'SOLD' ? 'bg-gray-800 text-white' :
                        'bg-orange-100 text-orange-700'}`}>
                      {listing.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2 flex-wrap">
                      <Link href={`/listing/${listing.id}`} target="_blank" className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md">
                        View
                      </Link>

                      {listing.status !== 'APPROVED' && listing.status !== 'SOLD' && (
                        <form action={async () => { 'use server'; await updateListingStatus(listing.id, 'APPROVED') }}>
                          <button type="submit" className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md">Approve</button>
                        </form>
                      )}

                      {/* MARK AS SOLD BUTTON */}
                      {listing.status === 'APPROVED' && (
                        <form action={async () => { 'use server'; await updateListingStatus(listing.id, 'SOLD') }}>
                          <button type="submit" className="px-3 py-1.5 text-xs font-medium text-white bg-gray-800 hover:bg-gray-900 rounded-md">Mark Sold</button>
                        </form>
                      )}

                      <form action={async () => { 'use server'; await deleteListing(listing.id) }}>
                        <button type="submit" className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md">Delete</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}