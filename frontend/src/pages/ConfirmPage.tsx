import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import Header from "../components/Header"
import type { OrderSummary } from "../../../shared/drinks"

export default function ConfirmPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const order = useLocation().state as OrderSummary | null

  // Opened directly (e.g. after a refresh): nothing to confirm.
  if (!order) return <Navigate to="/main" replace />

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-md px-4 py-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
            ✓
          </div>
          <h1 className="text-2xl font-bold">{t("orderConfirmedTitle")}</h1>
          <p className="mt-1 text-stone-500">{t("orderConfirmedText")}</p>
        </div>

        <div className="card mb-6 divide-y divide-stone-100">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-4 text-sm">
            <dt className="text-stone-500">{t("table")}</dt>
            <dd className="font-semibold">{order.table}</dd>
            {order.name && (
              <>
                <dt className="text-stone-500">{t("name")}</dt>
                <dd className="font-semibold">{order.name}</dd>
              </>
            )}
            {order.comment && (
              <>
                <dt className="text-stone-500">{t("comment")}</dt>
                <dd>{order.comment}</dd>
              </>
            )}
          </dl>
          <ul className="p-4 text-sm">
            {order.cart.map((item) => (
              <li key={item.drink} className="flex justify-between py-1">
                <span>{item.drink}</span>
                <span className="font-semibold tabular-nums">× {item.quantity}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <button
            className="btn-dark w-full py-3"
            onClick={() => navigate("/main", { state: { ...order, cart: [], comment: "" } })}
          >
            {t("placeAnother")}
          </button>
          <button className="btn-ghost w-full py-3" onClick={() => navigate("/main", { state: order })}>
            🔁 {t("reorder")}
          </button>
        </div>
      </main>
    </div>
  )
}
