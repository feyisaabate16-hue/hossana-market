import prisma from '../lib/prisma'
import { PostForm } from './PostForm'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function PostListing() {
  // 🚨 SECURITY CHECK: Kick them out if they are not logged in
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  
  if (!userId) {
    // We now tell the login page WHY they were sent there
    redirect('/login?error=login_required')
  }

  const categories = await prisma.category.findMany({ where: { isActive: true } })
  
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