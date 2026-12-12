'use client'

import { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { translations, Language } from './i18n'

type LanguageContextType = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: typeof translations['en'];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error("useLanguage must be used within LanguageProvider")
  return context
}

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>('en')

  useEffect(() => {
    // Check if a cookie exists on load
    const match = document.cookie.match(new RegExp('(^| )lang=([^;]+)'))
    if (match) setLangState(match[2] as Language)
  }, [])

  const setLang = (newLang: Language) => {
    setLangState(newLang)
    document.cookie = `lang=${newLang}; path=/; max-age=31536000`
  }

  const t = translations[lang]

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}