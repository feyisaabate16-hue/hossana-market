'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function PasswordInput({
  placeholder = 'Enter your password',
}: {
  placeholder?: string
}) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="relative">
      <input
        name="password"
        required
        type={showPassword ? 'text' : 'password'}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 pr-10 focus:border-blue-500 focus:outline-none placeholder-slate-500"
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3 top-3 text-slate-400 hover:text-white focus:outline-none"
      >
        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  )
}