import { useEffect, useRef, useState } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  type TextInputInstance,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useTranslation } from "react-i18next"
import Toast from "react-native-toast-message"
import { type CartItem, type Category, DRINKS, MAX_QUANTITY } from "../../../shared/drinks"
import { api, ApiError } from "../api"
import DrinkCard from "../components/DrinkCard"
import Header from "../components/Header"
import QuantityStepper from "../components/QuantityStepper"
import { Badge, Button, Card, Chip, Input } from "../components/ui"
import type { ScreenProps } from "../navigation"
import { colors, radius } from "../theme"

const FILTERS: { value: "all" | Category; labelKey: string }[] = [
  { value: "all", labelKey: "all" },
  { value: "cocktail", labelKey: "cocktails" },
  { value: "shot", labelKey: "shots" },
]

export default function MenuScreen({ navigation, route }: ScreenProps<"Menu">) {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const scrollRef = useRef<ScrollViewInstance>(null)
  const tableRef = useRef<TextInputInstance>(null)
  const cartY = useRef(0)

  const [table, setTable] = useState("")
  const [name, setName] = useState("")
  const [comment, setComment] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [filter, setFilter] = useState<"all" | Category>("all")
  const [submitting, setSubmitting] = useState(false)

  // "Order the same again" from the confirmation screen
  const restore = route.params?.restore
  useEffect(() => {
    if (!restore) return
    setTable(restore.table)
    setName(restore.name)
    setComment(restore.comment)
    setCart(restore.cart)
  }, [restore])

  const drinks = DRINKS.filter((d) => filter === "all" || d.category === filter)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  const requireTable = () => {
    if (table) return true
    Toast.show({ type: "error", text1: t("missingTable"), text2: t("pleaseEnterTable") })
    scrollRef.current?.scrollTo({ y: 0, animated: true })
    tableRef.current?.focus()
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
    Toast.show({ type: "success", text1: t("addedToCart"), text2: `${quantity} × ${drink}`, visibilityTime: 1800 })
    return true
  }

  const setQuantity = (index: number, quantity: number) =>
    setCart((prev) => prev.map((item, i) => (i === index ? { ...item, quantity } : item)))

  const removeFromCart = (index: number) => setCart((prev) => prev.filter((_, i) => i !== index))

  const submitOrder = async () => {
    if (!requireTable()) return
    if (cart.length === 0) {
      Toast.show({ type: "error", text1: t("cartEmpty"), text2: t("addItemsFirst") })
      return
    }
    setSubmitting(true)
    try {
      await api("POST", "/orders", { table, name: name.trim(), comment: comment.trim(), items: cart })
      navigation.navigate("Confirm", { order: { table, name, comment, cart } })
      setCart([])
      setComment("")
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        Toast.show({ type: "error", text1: t("tooManyRequestsTitle"), text2: t("tooManyRequests") })
      } else {
        Toast.show({ type: "error", text1: t("error"), text2: t("couldNotPlaceOrder") })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <View style={styles.screen}>
      <Header
        onHome={() => navigation.navigate("Cover")}
        right={
          <Pressable onPress={() => navigation.navigate("Bartender")}>
            <Text style={styles.staff}>{t("staffLogin")}</Text>
          </Pressable>
        }
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.content, { paddingBottom: (totalItems > 0 ? 96 : 24) + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.section}>
            <Text style={styles.overline}>{t("yourTable").toUpperCase()}</Text>
            <View>
              <Text style={styles.label}>{t("tableNumber")}</Text>
              <Input
                ref={tableRef}
                keyboardType="number-pad"
                maxLength={4}
                placeholder="5"
                value={table}
                onChangeText={(v) => setTable(v.replace(/\D/g, ""))}
              />
            </View>
            <View>
              <Text style={styles.label}>
                {t("name")} <Text style={styles.optional}>({t("optional")})</Text>
              </Text>
              <Input maxLength={50} value={name} onChangeText={(v) => setName(v.replace(/[^\p{L}\s'-]/gu, ""))} />
            </View>
          </Card>

          <View style={styles.menuHeader}>
            <Text style={styles.h2}>{t("menu")}</Text>
            <View style={styles.row}>
              {FILTERS.map(({ value, labelKey }) => (
                <Chip key={value} label={t(labelKey)} active={filter === value} onPress={() => setFilter(value)} />
              ))}
            </View>
          </View>

          <View style={{ gap: 16 }}>
            {drinks.map((drink) => (
              <DrinkCard key={drink.key} drink={drink} onAdd={addToCart} />
            ))}
          </View>

          <View onLayout={(e) => (cartY.current = e.nativeEvent.layout.y)}>
            <Card style={[styles.section, { marginTop: 24 }]}>
              <View style={styles.cartTitle}>
                <Text style={styles.h3}>{t("yourOrder")}</Text>
                {totalItems > 0 && <Badge label={String(totalItems)} bg={colors.amber100} color={colors.amber800} />}
              </View>

              {cart.length === 0 ? (
                <Text style={styles.empty}>{t("emptyCart")}</Text>
              ) : (
                cart.map((item, index) => (
                  <View key={item.drink} style={[styles.cartRow, index > 0 && styles.divider]}>
                    <Text style={styles.cartDrink}>{item.drink}</Text>
                    <QuantityStepper size="sm" value={item.quantity} max={MAX_QUANTITY} onChange={(q) => setQuantity(index, q)} />
                    <Pressable onPress={() => removeFromCart(index)} hitSlop={8} accessibilityLabel="Remove" style={styles.remove}>
                      <Text style={styles.removeText}>✕</Text>
                    </Pressable>
                  </View>
                ))
              )}

              <Input
                multiline
                maxLength={300}
                placeholder={t("commentsPlaceholder")}
                value={comment}
                onChangeText={setComment}
                style={styles.comment}
              />
              <Button
                title={submitting ? t("sending") : t("submitOrder")}
                variant="dark"
                large
                onPress={submitOrder}
                disabled={submitting || cart.length === 0}
              />
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {totalItems > 0 && (
        <View style={[styles.bottomBar, { paddingBottom: 12 + insets.bottom }]}>
          <Button variant="dark" large onPress={() => scrollRef.current?.scrollTo({ y: cartY.current, animated: true })}>
            <Text style={styles.viewOrderText}>{t("viewOrder")}</Text>
            <Badge label={String(totalItems)} bg={colors.amber500} color={colors.stone950} />
          </Button>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.stone50 },
  content: { padding: 16, gap: 20 },
  staff: { fontSize: 14, fontWeight: "500", color: colors.stone500 },
  section: { padding: 16, gap: 14 },
  overline: { fontSize: 13, fontWeight: "600", letterSpacing: 0.6, color: colors.stone400 },
  label: { fontSize: 14, fontWeight: "500", color: colors.stone700, marginBottom: 4 },
  optional: { fontWeight: "400", color: colors.stone400 },
  menuHeader: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 },
  h2: { fontSize: 24, fontWeight: "700", color: colors.stone900 },
  h3: { fontSize: 18, fontWeight: "700", color: colors.stone900 },
  row: { flexDirection: "row", gap: 8 },
  cartTitle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  empty: {
    backgroundColor: colors.stone50,
    borderRadius: radius.md,
    padding: 16,
    textAlign: "center",
    fontSize: 14,
    color: colors.stone500,
  },
  cartRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  divider: { borderTopWidth: 1, borderTopColor: colors.stone100 },
  cartDrink: { flex: 1, fontSize: 14, fontWeight: "500", color: colors.stone900 },
  remove: { padding: 6, borderRadius: 8 },
  removeText: { color: colors.stone400, fontSize: 14 },
  comment: { minHeight: 80, textAlignVertical: "top", fontSize: 14 },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderTopWidth: 1,
    borderTopColor: colors.stone200,
  },
  viewOrderText: { color: colors.white, fontSize: 17, fontWeight: "600" },
})
