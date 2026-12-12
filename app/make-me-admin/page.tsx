import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import prisma from '../lib/prisma'

export default async function MakeMeAdmin() {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  // If not logged in, go to login
  if (!userId) {
    redirect('/login')
  }

  // Force update the database to make this user an ADMIN
  await prisma.user.update({
    where: { id: userId },
    data: { role: 'ADMIN' }
  })

  // Send them straight to the admin dashboard
  redirect('/admin')
}