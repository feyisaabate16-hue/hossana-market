import { redirect } from 'next/navigation'
import Link from 'next/link'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import prisma from '../lib/prisma'

async function loginUser(formData: FormData) {
  'use server'
  
  const phone = formData.get('phone') as string
  const password = formData.get('password') as string

  const user = await prisma.user.findUnique({
    where: { phone }
  })

  if (!user) {
    redirect('/login?error=notfound')
  }

  const isValidPassword = await bcrypt.compare(password, user.password)

  if (!isValidPassword) {
    redirect('/login?error=wrongpassword')
  }

  const cookieStore = await cookies()
  cookieStore.set('userId', user.id, {
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, 
    path: '/',
  })

  // --- THE MAGIC REDIRECT ---
  // If you are an Admin, go straight to the Dashboard!
  if (user.role === 'ADMIN') {
    redirect('/admin')
  } else {
    redirect('/')
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ success?: string, error?: string }> }) {
  const params = await searchParams;
  const success = params.success;
  const error = params.error;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-center p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-blue-600 mb-2">Hossana Market</h1>
        <p className="text-gray-500">Welcome back! Please login to your account.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 w-full max-w-md mx-auto">
        
        {success === 'registered' && (
          <div className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700 border border-green-200 font-medium">
            🎉 Congratulations! Your account is created. Please login.
          </div>
        )}

        {error === 'notfound' && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            Account not found. Please check your phone number or sign up.
          </div>
        )}
        {error === 'wrongpassword' && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            Incorrect password. Please try again.
          </div>
        )}

        <form action={loginUser} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input name="phone" required type="tel" placeholder="e.g. 0911223344" className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input name="password" required type="password" placeholder="Enter your password" className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none" />
          </div>

          <button type="submit" className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white shadow-md hover:bg-blue-700 mt-2">
            Login
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account? <Link href="/signup" className="text-blue-600 font-semibold hover:underline">Sign up here</Link>
        </p>
      </div>

      <div className="text-center mt-8">
        <Link href="/" className="text-gray-500 text-sm hover:text-blue-600">
          ← Back to Home
        </Link>
      </div>
    </main>
  )
}