import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

export type Language = "ar" | "en"

type LanguageContextValue = {
  language: Language
  isEnglish: boolean
  toggleLanguage: () => void
  setLanguage: (language: Language) => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)
const KEY = "da3wety-language"

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "ar" } catch { return "ar" }
  })

  useEffect(() => {
    try { localStorage.setItem(KEY, language) } catch { /* storage may be unavailable */ }
    document.documentElement.lang = language
    document.documentElement.dir = language === "en" ? "ltr" : "rtl"
    document.body.dataset.language = language
  }, [language])

  const value = useMemo(() => ({
    language,
    isEnglish: language === "en",
    setLanguage,
    toggleLanguage: () => setLanguage((current) => current === "ar" ? "en" : "ar"),
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider")
  return value
}
