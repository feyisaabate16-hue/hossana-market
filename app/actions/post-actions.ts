'use server'

import prisma from '../lib/prisma'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function createListing(formData: FormData) {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  if (!userId) return { error: 'Please login first' }

  const title = formData.get('title') as string
  const price = parseFloat(formData.get('price') as string)
  const description = formData.get('description') as string
  const location = formData.get('location') as string
  const phone = formData.get('phone') as string
  const categoryId = formData.get('categoryId') as string 
  const transactionId = formData.get('transactionId') as string 
  const receiptFile = formData.get('receipt') as File 
  
  const imageUrls = JSON.parse(formData.get('imageUrls') as string) as string[]

  if (imageUrls.length > 3) return { error: 'Maximum 3 images allowed.' }
  if (imageUrls.length === 0) return { error: 'At least 1 image is required.' }
  if (!categoryId) return { error: 'Please select a category.' }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return { error: 'User not found' }

  const feeEnabledSetting = await prisma.platformSetting.findUnique({ where: { key: 'postingFeeEnabled' } })
  const isFeeEnabled = feeEnabledSetting?.value === 'true'

  let receiptUrl = null

  // Upload receipt if required
  if (isFeeEnabled && receiptFile && receiptFile.size > 0) {
    const fileExt = receiptFile.name.split('.').pop()
    const fileName = `receipt-${Math.random()}.${fileExt}` 
    const { error } = await supabase.storage.from('listings').upload(fileName, receiptFile)
    if (!error) {
      const { data } = supabase.storage.from('listings').getPublicUrl(fileName)
      receiptUrl = data.publicUrl
    }
  }

  try {
    await prisma.listing.create({
      data: {
        title, price, description, location, phone,
        imageUrl: imageUrls[0] || null,
        images: imageUrls,
        transactionId: isFeeEnabled ? transactionId : null,
        receiptUrl: isFeeEnabled ? receiptUrl : null,
        status: 'PENDING', 
        categoryId: categoryId, 
        sellerId: user.id, 
      }
    })
    return { success: true }
  } catch (error) {
    console.error("Prisma Create Error:", error)
    return { error: 'Failed to create listing. Check terminal for details.' }
  }
}