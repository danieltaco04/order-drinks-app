import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { LanguageSwitcher } from "../components/Header"

const FLOATING = ["🍹", "🍸", "🥂", "🍋", "🌿", "🍍", "🍒", "🧊"]

export default function CoverPage() {
  const { t } = useTranslation()

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-stone-950 text-white">
      {/* Soft colour glow in place of a cover photo */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-amber-500/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-rose-500/25 blur-3xl" />

      <header className="relative z-10 flex items-center justify-between p-5">
        <span className="font-bold">🍹 {t("appName")}</span>
        <LanguageSwitcher dark />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-8 grid grid-cols-4 gap-3 text-4xl animate-in fade-in zoom-in-95 duration-700">
          {FLOATING.map((emoji, i) => (
            <span
              key={emoji}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10"
              style={{ transform: `rotate(${(i % 2 ? 1 : -1) * 6}deg)` }}
            >
              {emoji}
            </span>
          ))}
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          {t("welcomeTitle")}
        </h1>
        <p className="mt-3 text-lg text-stone-300 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {t("welcomeSubtitle")}
        </p>
        <Link to="/main" className="btn-primary mt-8 w-full py-3.5 text-lg">
          {t("startOrder")} →
        </Link>
      </main>

      <footer className="relative z-10 p-5 text-center">
        <Link to="/bartender" className="text-sm text-stone-400 hover:text-white">
          {t("staffLogin")}
        </Link>
      </footer>
    </div>
  )
}
