import { cookies } from 'next/headers'
import prisma from '../../../lib/prisma'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { updateListing } from '../../../actions/user-actions'
import { ArrowLeft } from 'lucide-react'

export default async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) redirect('/login')

  const listing = await prisma.listing.findUnique({ 
    where: { id },
    include: { category: true }
  })

  // Security: If it doesn't exist, or they don't own it, kick them out
  if (!listing || listing.sellerId !== userId) {
    notFound()
  }

  return (
    <div className="p-4 pb-24">
      <header className="flex items-center gap-3 mb-6">
        <Link href="/profile" className="text-blue-500 font-bold flex items-center gap-1">
          <ArrowLeft size={20} /> Back
        </Link>
        <h1 className="text-xl font-bold text-white">Edit Listing</h1>
      </header>

      <form action={updateListing} className="space-y-5 bg-slate-800 p-6 rounded-xl border border-slate-700">
        <input type="hidden" name="id" value={listing.id} />

        {/* READ-ONLY INFO */}
        <div className="opacity-60">
          <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Category (Locked)</label>
          <input disabled value={listing.category.name} className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 cursor-not-allowed" />
        </div>

        <div className="opacity-60">
          <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Title (Locked)</label>
          <input disabled value={listing.title} className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 cursor-not-allowed" />
        </div>

        <div className="opacity-60">
          <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Photos (Locked)</label>
          <div className="text-sm text-slate-500 italic">Photos cannot be changed after posting to prevent scams.</div>
        </div>

        {/* EDITABLE INFO */}
        <div className="border-t border-slate-700 pt-4">
          <label className="text-xs font-bold text-blue-400 uppercase mb-1 block">Price (ETB) ✏️</label>
          <input name="price" required type="number" defaultValue={listing.price} className="w-full rounded-xl border border-blue-500 bg-slate-900 text-white p-3 focus:outline-none" />
        </div>

        <div>
          <label className="text-xs font-bold text-blue-400 uppercase mb-1 block">Phone Number ✏️</label>
          <input name="phone" required type="tel" defaultValue={listing.phone} className="w-full rounded-xl border border-blue-500 bg-slate-900 text-white p-3 focus:outline-none" />
        </div>

        <button type="submit" className="w-full rounded-xl bg-blue-600 py-4 font-bold text-white shadow-md hover:bg-blue-700 transition-all mt-4">
          Save Changes
        </button>
      </form>
    </div>
  )
}