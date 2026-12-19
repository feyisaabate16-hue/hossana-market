'use server'

import prisma from '../lib/prisma'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// --- MARK AS SOLD ---
export async function markAsSold(listingId: string) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) return { error: 'Unauthorized' }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } })
  if (listing?.sellerId !== userId) return { error: 'Not your listing' }

  await prisma.listing.update({
    where: { id: listingId },
    data: { status: 'SOLD' }
  })

  revalidatePath('/profile')
  revalidatePath('/')
  return { success: true }
}

// --- DELETE LISTING ---
export async function deleteListing(listingId: string) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) return { error: 'Unauthorized' }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } })
  if (listing?.sellerId !== userId) return { error: 'Not your listing' }

  await prisma.listing.delete({ where: { id: listingId } })

  revalidatePath('/profile')
  revalidatePath('/')
  return { success: true }
}

// --- UPDATE LISTING (Price + Phone only) ---
export async function updateListing(formData: FormData) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  // If not logged in, redirect to login
  if (!userId) {
    redirect('/login')
  }

  const id = formData.get('id') as string
  const price = parseFloat(formData.get('price') as string)
  const phone = formData.get('phone') as string

  const listing = await prisma.listing.findUnique({ where: { id } })

  // If listing does not exist OR seller is different, redirect back to profile
  if (!listing || listing.sellerId !== userId) {
    redirect('/profile')
  }

  // Only price and phone can be edited (photos & category are locked)
  await prisma.listing.update({
    where: { id },
    data: { price, phone }
  })

  revalidatePath('/profile')
  revalidatePath('/')
  redirect('/profile')
}