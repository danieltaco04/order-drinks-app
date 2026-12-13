import { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Toast from "react-native-toast-message"
import { api, ApiError, tokenStore } from "../api"
import { Badge, Button, Card, Chip, Input } from "../components/ui"
import type { ScreenProps } from "../navigation"
import { colors, radius } from "../theme"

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

function LoginForm({ onLoggedIn, onBack }: { onLoggedIn: () => void; onBack: () => void }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)

  const login = async () => {
    setBusy(true)
    try {
      const res = await api<{ token: string }>("POST", "/login", { username, password })
      await tokenStore.set(res.token)
      onLoggedIn()
    } catch (error) {
      Toast.show({ type: "error", text1: "Login failed", text2: error instanceof ApiError ? error.message : "Please try again" })
      setBusy(false)
    }
  }

  return (
    <View style={styles.loginScreen}>
      <Card style={styles.loginCard}>
        <View style={{ alignItems: "center", marginBottom: 12 }}>
          <Text style={{ fontSize: 36, marginBottom: 6 }}>🍸</Text>
          <Text style={styles.loginTitle}>Bartender login</Text>
          <Text style={styles.muted}>Staff only</Text>
        </View>
        <Input placeholder="Username" autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} />
        <Input
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={login}
          returnKeyType="go"
        />
        <Button
          title={busy ? "Signing in…" : "Sign in"}
          variant="dark"
          large
          onPress={login}
          disabled={busy || !username || !password}
        />
        <Pressable onPress={onBack} style={{ alignItems: "center", paddingTop: 8 }}>
          <Text style={styles.muted}>← Back to the menu</Text>
        </Pressable>
      </Card>
    </View>
  )
}

function OrderCard({ order, onComplete }: { order: Order; onComplete: (id: number) => void }) {
  return (
    <Card style={[styles.order, order.is_completed ? { opacity: 0.6 } : styles.orderOpen]}>
      <View style={styles.orderHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderMeta}>
            #{order.id} · {formatTime(order.created_at)}
          </Text>
          <Text style={styles.orderTable}>Table {order.table}</Text>
          {order.name && <Text style={styles.muted}>{order.name}</Text>}
        </View>
        {order.is_completed ? (
          <Badge label="Done" bg={colors.emerald100} color={colors.emerald700} />
        ) : (
          <Badge label="Open" bg={colors.amber100} color={colors.amber800} />
        )}
      </View>

      <View style={{ gap: 4 }}>
        {order.items.map((item) => (
          <View key={item.id} style={{ flexDirection: "row", gap: 8 }}>
            <Text style={styles.itemQty}>{item.quantity}×</Text>
            <Text style={styles.itemDrink}>{item.drink}</Text>
          </View>
        ))}
      </View>

      {order.comment && <Text style={styles.comment}>“{order.comment}”</Text>}

      {!order.is_completed && <Button title="✓ Mark done" onPress={() => onComplete(order.id)} />}
    </Card>
  )
}

export default function BartenderScreen({ navigation }: ScreenProps<"Bartender">) {
  const insets = useSafeAreaInsets()
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null) // null = checking saved login
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<Filter>("open")

  useEffect(() => {
    tokenStore.load().then((token) => setLoggedIn(!!token))
  }, [])

  const endSession = useCallback(async () => {
    await tokenStore.clear()
    setLoggedIn(false)
    setOrders([])
    setLoading(true)
  }, [])

  const fetchOrders = useCallback(async () => {
    try {
      setOrders(await api<Order[]>("GET", "/orders"))
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        Toast.show({ type: "error", text1: error.message })
        endSession()
      } else {
        Toast.show({ type: "error", text1: "Could not load orders", text2: error instanceof ApiError ? error.message : undefined })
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

  const refresh = async () => {
    setRefreshing(true)
    await fetchOrders()
    setRefreshing(false)
  }

  const logout = async () => {
    await api("POST", "/logout").catch(() => {}) // token may already be expired
    await endSession()
    Toast.show({ type: "success", text1: "Logged out" })
  }

  const completeOrder = async (id: number) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, is_completed: true } : o)))
    try {
      await api("POST", `/orders/${id}/complete`)
    } catch {
      Toast.show({ type: "error", text1: "Could not update the order" })
      fetchOrders()
    }
  }

  if (loggedIn === null) return <View style={styles.loginScreen} />
  if (!loggedIn) return <LoginForm onLoggedIn={() => setLoggedIn(true)} onBack={() => navigation.navigate("Menu")} />

  const openCount = orders.filter((o) => !o.is_completed).length
  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "open", label: "Open", count: openCount },
    { value: "completed", label: "Done", count: orders.length - openCount },
    { value: "all", label: "All", count: orders.length },
  ]
  const visible = orders.filter((o) => (filter === "all" ? true : filter === "completed" ? o.is_completed : !o.is_completed))

  return (
    <View style={styles.screen}>
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={styles.topTitle}>🍸 Orders</Text>
          {openCount > 0 && <Badge label={`${openCount} open`} bg={colors.amber500} color={colors.stone950} />}
        </View>
        <Pressable onPress={logout} hitSlop={8}>
          <Text style={styles.logout}>Log out</Text>
        </Pressable>
      </View>

      <View style={styles.filters}>
        {filters.map(({ value, label, count }) => (
          <Chip key={value} label={`${label}  ${count}`} active={filter === value} onPress={() => setFilter(value)} />
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 64 }} color={colors.amber500} size="large" />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(o) => String(o.id)}
          renderItem={({ item }) => <OrderCard order={item} onComplete={completeOrder} />}
          contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 12, paddingBottom: 16 + insets.bottom }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <Card style={{ padding: 40, alignItems: "center" }}>
              <Text style={{ fontSize: 30, marginBottom: 8 }}>🧊</Text>
              <Text style={styles.muted}>{filter === "open" ? "All caught up, no open orders." : "No orders here yet."}</Text>
            </Card>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.stone50 },
  loginScreen: { flex: 1, backgroundColor: colors.stone950, justifyContent: "center", padding: 20 },
  loginCard: { padding: 24, gap: 12, borderWidth: 0 },
  loginTitle: { fontSize: 20, fontWeight: "700", color: colors.stone900 },
  muted: { fontSize: 14, color: colors.stone500 },
  topBar: {
    backgroundColor: colors.stone950,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topTitle: { color: colors.white, fontWeight: "700", fontSize: 16 },
  logout: { color: colors.stone300, fontSize: 14 },
  filters: { flexDirection: "row", gap: 8, padding: 16 },
  order: { padding: 16, gap: 12 },
  orderOpen: { borderLeftWidth: 4, borderLeftColor: colors.amber500 },
  orderHeader: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  orderMeta: { fontSize: 12, fontWeight: "500", color: colors.stone400 },
  orderTable: { fontSize: 18, fontWeight: "700", color: colors.stone900 },
  itemQty: { width: 26, fontWeight: "700", fontSize: 14, color: colors.stone900 },
  itemDrink: { fontSize: 14, color: colors.stone900, flex: 1 },
  comment: {
    backgroundColor: colors.stone50,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    fontStyle: "italic",
    color: colors.stone600,
  },
})
