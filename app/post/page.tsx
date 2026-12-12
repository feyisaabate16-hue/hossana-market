import prisma from '../lib/prisma'
import { PostForm } from './PostForm'

export default async function PostListing() {
  // 1. Fetch Categories
  const categories = await prisma.category.findMany({ 
    where: { isActive: true } 
  })

  // 2. Fetch Platform Settings
  const settings = await prisma.platformSetting.findMany()
  const isFeeEnabled = settings.find(s => s.key === 'postingFeeEnabled')?.value === 'true'
  const telebirrNumber = settings.find(s => s.key === 'telebirrNumber')?.value || '0911223344'

  return (
    <PostForm 
      categories={categories} 
      isFeeEnabled={isFeeEnabled} 
      telebirrNumber={telebirrNumber} 
    />
  )
}