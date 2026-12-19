import { redirect } from 'next/navigation'
import Link from 'next/link'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import prisma from '../lib/prisma'
import { PasswordInput } from '../components/PasswordInput'
import { translations, Language } from '../lib/i18n'

async function loginUser(formData: FormData) {
  'use server'
  const phone = formData.get('phone') as string
  const password = formData.get('password') as string

  const user = await prisma.user.findUnique({ where: { phone } })
  if (!user) redirect('/login?error=notfound')

  const isValidPassword = await bcrypt.compare(password, user.password)
  if (!isValidPassword) redirect('/login?error=wrongpassword')

  const cookieStore = await cookies()
  cookieStore.set('userId', user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  if (user.role === 'ADMIN') redirect('/admin')
  redirect('/')
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const params = await searchParams
  const success = params.success
  const error = params.error

  const cookieStore = await cookies()
  const lang = (cookieStore.get('lang')?.value as Language) || 'en'
  const t = translations[lang]

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-blue-500 mb-2">{t.appName}</h1>
        <p className="text-slate-400">{t.welcomeBack}</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-700 w-full max-w-md mx-auto">
        {success === 'registered' && (
          <div className="mb-4 rounded-md bg-green-900/30 p-3 text-sm text-green-400 border border-green-800 font-medium">
            {t.congratulations}
          </div>
        )}

        {error === 'login_required' && (
          <div className="mb-4 rounded-md bg-orange-900/30 p-3 text-sm text-orange-400 border border-orange-800 font-medium">
            {t.loginRequired}
          </div>
        )}

        {error === 'notfound' && (
          <div className="mb-4 rounded-md bg-red-900/30 p-3 text-sm text-red-400 border border-red-800">
            {t.notFoundError}
          </div>
        )}

        {error === 'wrongpassword' && (
          <div className="mb-4 rounded-md bg-red-900/30 p-3 text-sm text-red-400 border border-red-800">
            {t.wrongPasswordError}
          </div>
        )}

        <form action={loginUser} className="space-y-5">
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
            <PasswordInput placeholder={t.passwordPlaceholder} />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-md hover:bg-blue-700 mt-2 transition-all active:scale-95"
          >
            {t.login}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          {t.dontHaveAccount}{' '}
          <Link href="/signup" className="text-blue-500 font-semibold hover:underline">
            {t.signupHere}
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