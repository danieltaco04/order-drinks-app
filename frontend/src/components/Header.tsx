import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"

const LANGUAGES = ["en", "es", "de"] as const

export function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { i18n } = useTranslation()
  return (
    <div className={`flex rounded-full p-0.5 ${dark ? "bg-white/10" : "bg-stone-100"}`}>
      {LANGUAGES.map((lang) => {
        const active = i18n.resolvedLanguage === lang
        return (
          <button
            key={lang}
            onClick={() => i18n.changeLanguage(lang)}
            className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
              active ? (dark ? "bg-white text-stone-900" : "bg-stone-900 text-white") : dark ? "text-white/70" : "text-stone-500"
            }`}
          >
            {lang.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}

export default function Header({ right }: { right?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-stone-50/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span className="text-xl">🍹</span>
          <span>{t("appName")}</span>
        </Link>
        <div className="flex items-center gap-2">
          {right}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  )
}
