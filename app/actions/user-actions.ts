'use server'

import prisma from '../lib/prisma'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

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

// 🚨 THE FIX IS HERE 🚨
export async function updateListing(formData: FormData) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  
  // If not logged in, redirect them
  if (!userId) redirect('/login') 

  const id = formData.get('id') as string
  const price = parseFloat(formData.get('price') as string)
  const phone = formData.get('phone') as string

  const listing = await prisma.listing.findUnique({ where: { id } })
  
  // If they don't own it, throw an error (React allows this in form actions)
  if (listing?.sellerId !== userId) {
    throw new Error("Unauthorized to edit this listing")
  }

  await prisma.listing.update({
    where: { id },
    data: { price, phone } // Only updating these two fields!
  })

  revalidatePath('/profile')
  revalidatePath('/')
  redirect('/profile')
}