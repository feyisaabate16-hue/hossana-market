import { redirect } from 'next/navigation'
import Link from 'next/link'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import prisma from '../lib/prisma'
import { translations, Language } from '../lib/i18n'

async function signUp(formData: FormData) {
  'use server'
  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const password = formData.get('password') as string

  const existingUser = await prisma.user.findUnique({ where: { phone } })
  if (existingUser) redirect('/signup?error=exists')

  const hashedPassword = await bcrypt.hash(password, 10)
  await prisma.user.create({
    data: {
      name,
      phone,
      password: hashedPassword,
      role: 'USER',
    },
  })

  redirect('/login?success=registered')
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const error = params.error

  const cookieStore = await cookies()
  const lang = (cookieStore.get('lang')?.value as Language) || 'en'
  const t = translations[lang]

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-blue-500 mb-2">{t.createAccount}</h1>
        <p className="text-slate-400">{t.joinMarket}</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-700 w-full max-w-md mx-auto">
        {error === 'exists' && (
          <div className="mb-4 rounded-md bg-red-900/30 p-3 text-sm text-red-400 border border-red-800">
            {t.accountExistsError}
          </div>
        )}

        <form action={signUp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              {t.fullName}
            </label>
            <input
              name="name"
              required
              type="text"
              placeholder={t.fullNamePlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              {t.phoneNumber}
            </label>
            <input
              name="phone"
              required
              type="tel"
              placeholder={t.phonePlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              {t.password}
            </label>
            <input
              name="password"
              required
              type="password"
              placeholder={t.passwordPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-md hover:bg-blue-700 mt-4 transition-all active:scale-95"
          >
            {t.signup}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          {t.alreadyHaveAccount}{' '}
          <Link href="/login" className="text-blue-500 font-semibold hover:underline">
            {t.loginHere}
          </Link>
        </p>
      </div>

      <div className="text-center mt-8">
        <Link href="/" className="text-slate-500 text-sm hover:text-blue-500 transition-colors">
          ← {t.backToHome}
        </Link>
      </div>
    </div>
  )
}