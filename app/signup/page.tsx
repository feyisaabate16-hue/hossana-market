import { redirect } from 'next/navigation'
import Link from 'next/link'
import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma' // <-- FIXED IMPORT

async function signUp(formData: FormData) {
  'use server'
  
  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const password = formData.get('password') as string

  const existingUser = await prisma.user.findUnique({
    where: { phone }
  })

  if (existingUser) {
    redirect('/signup?error=exists')
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  await prisma.user.create({
    data: {
      name,
      phone,
      password: hashedPassword,
      role: 'USER', // <-- REGULAR USERS CAN NEVER MAKE THEMSELVES ADMIN
    }
  })

  redirect('/login?success=registered')
}

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const error = params.error;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-center p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-blue-600 mb-2">Create an Account</h1>
        <p className="text-gray-500">Join Hossana Market to start buying and selling.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 w-full max-w-md mx-auto">
        
        {error === 'exists' && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            A user with this phone number already exists. Please login instead.
          </div>
        )}

        <form action={signUp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input name="name" required type="text" placeholder="e.g. Feyisa Abate" className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input name="phone" required type="tel" placeholder="e.g. 0911223344" className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input name="password" required type="password" placeholder="Create a password" className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none" />
          </div>

          <button type="submit" className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white shadow-md hover:bg-blue-700 mt-4">
            Sign Up
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account? <Link href="/login" className="text-blue-600 font-semibold hover:underline">Login here</Link>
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