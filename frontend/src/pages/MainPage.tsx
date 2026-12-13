import { useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import toast from "react-hot-toast"
import { api, errorStatus } from "../api"
import DrinkCard from "../components/DrinkCard"
import Header from "../components/Header"
import QuantityStepper from "../components/QuantityStepper"
import { type CartItem, type Category, DRINKS, MAX_QUANTITY, type OrderSummary } from "../../../shared/drinks"

const FILTERS: { value: "all" | Category; labelKey: string }[] = [
  { value: "all", labelKey: "all" },
  { value: "cocktail", labelKey: "cocktails" },
  { value: "shot", labelKey: "shots" },
]

export default function MainPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const restored = useLocation().state as OrderSummary | null
  const cartRef = useRef<HTMLElement>(null)
  const tableRef = useRef<HTMLInputElement>(null)

  const [table, setTable] = useState(restored?.table ?? "")
  const [name, setName] = useState(restored?.name ?? "")
  const [comment, setComment] = useState(restored?.comment ?? "")
  const [cart, setCart] = useState<CartItem[]>(restored?.cart ?? [])
  const [filter, setFilter] = useState<"all" | Category>("all")
  const [submitting, setSubmitting] = useState(false)

  const drinks = DRINKS.filter((d) => filter === "all" || d.category === filter)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  const requireTable = () => {
    if (table) return true
    toast.error(`${t("missingTable")}\n${t("pleaseEnterTable")}`)
    tableRef.current?.focus()
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    return false
  }

  const addToCart = (drink: string, quantity: number) => {
    if (!requireTable()) return false
    setCart((prev) => {
      const existing = prev.find((item) => item.drink === drink)
      if (!existing) return [...prev, { drink, quantity }]
      return prev.map((item) =>
        item === existing ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + quantity) } : item,
      )
    })
    toast.success(`${t("addedToCart")}\n${quantity} × ${drink}`)
    return true
  }

  const setQuantity = (index: number, quantity: number) =>
    setCart((prev) => prev.map((item, i) => (i === index ? { ...item, quantity } : item)))

  const removeFromCart = (index: number) => setCart((prev) => prev.filter((_, i) => i !== index))

  const submitOrder = async () => {
    if (!requireTable()) return
    if (cart.length === 0) {
      toast.error(`${t("cartEmpty")}\n${t("addItemsFirst")}`)
      return
    }
    setSubmitting(true)
    try {
      await api.post("/orders", { table, name: name.trim(), comment: comment.trim(), items: cart })
      const summary: OrderSummary = { table, name, comment, cart }
      navigate("/confirm", { state: summary })
    } catch (error) {
      if (errorStatus(error) === 429) toast.error(`${t("tooManyRequestsTitle")}\n${t("tooManyRequests")}`)
      else toast.error(`${t("error")}\n${t("couldNotPlaceOrder")}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-10">
      <Header
        right={
          <Link to="/bartender" className="text-sm font-medium text-stone-500 hover:text-stone-900">
            {t("staffLogin")}
          </Link>
        }
      />

      <main className="mx-auto grid max-w-5xl gap-6 px-4 pt-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="card grid gap-4 p-4 sm:grid-cols-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 sm:col-span-2">{t("yourTable")}</h2>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-stone-700">{t("tableNumber")}</span>
              <input
                ref={tableRef}
                className="input"
                inputMode="numeric"
                maxLength={4}
                placeholder="5"
                value={table}
                onChange={(e) => setTable(e.target.value.replace(/\D/g, ""))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-stone-700">
                {t("name")} <span className="font-normal text-stone-400">({t("optional")})</span>
              </span>
              <input
                className="input"
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value.replace(/[^\p{L}\s'-]/gu, ""))}
              />
            </label>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold">{t("menu")}</h2>
              <div className="flex gap-2">
                {FILTERS.map(({ value, labelKey }) => (
                  <button
                    key={value}
                    className={filter === value ? "chip-on" : "chip-off"}
                    onClick={() => setFilter(value)}
                  >
                    {t(labelKey)}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {drinks.map((drink) => (
                <DrinkCard key={drink.key} drink={drink} onAdd={addToCart} />
              ))}
            </div>
          </section>
        </div>

        <aside ref={cartRef} className="lg:sticky lg:top-20 lg:self-start">
          <section className="card p-4">
            <h2 className="mb-3 flex items-center justify-between text-lg font-bold">
              {t("yourOrder")}
              {totalItems > 0 && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm text-amber-800">{totalItems}</span>
              )}
            </h2>

            {cart.length === 0 ? (
              <p className="rounded-xl bg-stone-50 p-4 text-center text-sm text-stone-500">{t("emptyCart")}</p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {cart.map((item, index) => (
                  <li key={item.drink} className="flex items-center gap-2 py-2.5">
                    <span className="flex-1 text-sm font-medium">{item.drink}</span>
                    <QuantityStepper
                      size="sm"
                      value={item.quantity}
                      max={MAX_QUANTITY}
                      onChange={(q) => setQuantity(index, q)}
                    />
                    <button
                      onClick={() => removeFromCart(index)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <textarea
              className="input mt-3 min-h-[80px] text-sm"
              maxLength={300}
              placeholder={t("commentsPlaceholder")}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <button className="btn-dark mt-3 w-full py-3" onClick={submitOrder} disabled={submitting || cart.length === 0}>
              {submitting ? t("sending") : t("submitOrder")}
            </button>
          </section>
        </aside>
      </main>

      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/90 p-3 backdrop-blur lg:hidden">
          <button
            className="btn-dark w-full py-3"
            onClick={() => cartRef.current?.scrollIntoView({ behavior: "smooth" })}
          >
            {t("viewOrder")}
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-sm text-stone-950">{totalItems}</span>
          </button>
        </div>
      )}
    </div>
  )
}
