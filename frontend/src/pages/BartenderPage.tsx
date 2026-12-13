import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import toast from "react-hot-toast"
import { api, errorDetail, errorStatus, tokenStore } from "../api"

interface Order {
  id: number
  table: string
  name: string | null
  comment: string | null
  is_completed: boolean
  created_at: string
  items: { id: number; drink: string; quantity: number }[]
}

type Filter = "open" | "completed" | "all"

const REFRESH_MS = 10_000

const formatTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

function LoginForm({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api.post<{ token: string }>("/login", { username, password })
      tokenStore.set(res.data.token)
      onLoggedIn()
    } catch (error) {
      toast.error(`Login failed: ${errorDetail(error) ?? "please try again"}`)
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-950 p-5">
      <form onSubmit={login} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl animate-in fade-in zoom-in-95">
        <div className="mb-6 text-center">
          <div className="mb-2 text-4xl">🍸</div>
          <h1 className="text-xl font-bold">Bartender login</h1>
          <p className="text-sm text-stone-500">Staff only</p>
        </div>
        <div className="space-y-3">
          <input
            className="input"
            autoComplete="username"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="btn-dark w-full py-3" disabled={busy || !username || !password}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </div>
        <p className="mt-5 text-center text-sm">
          <Link to="/" className="text-stone-500 hover:text-stone-900">
            ← Back to the menu
          </Link>
        </p>
      </form>
    </div>
  )
}

function OrderCard({ order, onComplete }: { order: Order; onComplete: (id: number) => void }) {
  return (
    <article
      className={`card flex flex-col p-4 ${order.is_completed ? "opacity-60" : "border-l-4 border-l-amber-500"}`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-stone-400">
            #{order.id} · {formatTime(order.created_at)}
          </p>
          <p className="text-lg font-bold">Table {order.table}</p>
          {order.name && <p className="text-sm text-stone-500">{order.name}</p>}
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            order.is_completed ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
          }`}
        >
          {order.is_completed ? "Done" : "Open"}
        </span>
      </div>

      <ul className="mb-3 space-y-1 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex gap-2">
            <span className="w-6 font-bold tabular-nums">{item.quantity}×</span>
            <span>{item.drink}</span>
          </li>
        ))}
      </ul>

      {order.comment && (
        <p className="mb-3 rounded-lg bg-stone-50 px-3 py-2 text-sm italic text-stone-600">“{order.comment}”</p>
      )}

      {!order.is_completed && (
        <button className="btn-primary mt-auto w-full" onClick={() => onComplete(order.id)}>
          ✓ Mark done
        </button>
      )}
    </article>
  )
}

export default function BartenderPage() {
  const [loggedIn, setLoggedIn] = useState(() => !!tokenStore.get())
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>("open")

  const endSession = useCallback(() => {
    tokenStore.clear()
    setLoggedIn(false)
    setOrders([])
    setLoading(true)
  }, [])

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get<Order[]>("/orders")
      setOrders(res.data)
    } catch (error) {
      if (errorStatus(error) === 401) {
        toast.error(errorDetail(error) ?? "Session expired")
        endSession()
      } else {
        toast.error("Could not load orders", { id: "load-orders" })
      }
    } finally {
      setLoading(false)
    }
  }, [endSession])

  useEffect(() => {
    if (!loggedIn) return
    fetchOrders()
    const id = setInterval(fetchOrders, REFRESH_MS)
    return () => clearInterval(id)
  }, [loggedIn, fetchOrders])

  const logout = async () => {
    try {
      await api.post("/logout")
    } catch {
      // Token may already be expired; log out locally either way.
    }
    endSession()
    toast.success("Logged out")
  }

  const completeOrder = async (id: number) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, is_completed: true } : o)))
    try {
      await api.post(`/orders/${id}/complete`)
    } catch {
      toast.error("Could not update the order")
      fetchOrders()
    }
  }

  if (!loggedIn) return <LoginForm onLoggedIn={() => setLoggedIn(true)} />

  const openCount = orders.filter((o) => !o.is_completed).length
  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "open", label: "Open", count: openCount },
    { value: "completed", label: "Done", count: orders.length - openCount },
    { value: "all", label: "All", count: orders.length },
  ]
  const visible = orders.filter((o) =>
    filter === "all" ? true : filter === "completed" ? o.is_completed : !o.is_completed,
  )

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-stone-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 font-bold">
            🍸 Orders
            {openCount > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs text-stone-950">{openCount} open</span>
            )}
          </div>
          <button onClick={logout} className="rounded-lg px-3 py-1.5 text-sm text-stone-300 hover:bg-white/10 hover:text-white">
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex gap-2">
          {filters.map(({ value, label, count }) => (
            <button key={value} className={filter === value ? "chip-on" : "chip-off"} onClick={() => setFilter(value)}>
              {label} <span className="opacity-60">{count}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-amber-500" />
          </div>
        ) : visible.length === 0 ? (
          <div className="card p-10 text-center text-stone-500">
            <div className="mb-2 text-3xl">🧊</div>
            {filter === "open" ? "All caught up, no open orders." : "No orders here yet."}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((order) => (
              <OrderCard key={order.id} order={order} onComplete={completeOrder} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
