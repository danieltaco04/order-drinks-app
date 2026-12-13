import { ScrollView, StyleSheet, Text, View } from "react-native"
import { useTranslation } from "react-i18next"
import Header from "../components/Header"
import { Button, Card } from "../components/ui"
import type { ScreenProps } from "../navigation"
import { colors } from "../theme"

export default function ConfirmScreen({ navigation, route }: ScreenProps<"Confirm">) {
  const { t } = useTranslation()
  const { order } = route.params

  const details: [string, string][] = [
    [t("table"), order.table],
    [t("name"), order.name],
    [t("comment"), order.comment],
  ]

  return (
    <View style={styles.screen}>
      <Header onHome={() => navigation.navigate("Cover")} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.check}>
            <Text style={styles.checkText}>✓</Text>
          </View>
          <Text style={styles.title}>{t("orderConfirmedTitle")}</Text>
          <Text style={styles.subtitle}>{t("orderConfirmedText")}</Text>
        </View>

        <Card>
          <View style={styles.block}>
            {details
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <View key={label} style={styles.detail}>
                  <Text style={styles.detailLabel}>{label}</Text>
                  <Text style={styles.detailValue}>{value}</Text>
                </View>
              ))}
          </View>
          <View style={[styles.block, styles.divider]}>
            {order.cart.map((item) => (
              <View key={item.drink} style={styles.item}>
                <Text style={styles.itemText}>{item.drink}</Text>
                <Text style={styles.itemQty}>× {item.quantity}</Text>
              </View>
            ))}
          </View>
        </Card>

        <View style={{ gap: 12, marginTop: 24 }}>
          {/* The menu keeps table and name; the basket was emptied after sending. */}
          <Button title={t("placeAnother")} variant="dark" large onPress={() => navigation.goBack()} />
          <Button
            title={`🔁 ${t("reorder")}`}
            variant="ghost"
            large
            onPress={() => navigation.navigate("Menu", { restore: { ...order } })}
          />
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.stone50 },
  content: { padding: 16, paddingVertical: 40 },
  hero: { alignItems: "center", marginBottom: 24 },
  check: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.emerald100,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  checkText: { fontSize: 30, color: colors.emerald600 },
  title: { fontSize: 24, fontWeight: "700", color: colors.stone900 },
  subtitle: { fontSize: 16, color: colors.stone500, textAlign: "center", marginTop: 4 },
  block: { padding: 16, gap: 8 },
  divider: { borderTopWidth: 1, borderTopColor: colors.stone100 },
  detail: { flexDirection: "row", gap: 16 },
  detailLabel: { width: 80, fontSize: 14, color: colors.stone500 },
  detailValue: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.stone900 },
  item: { flexDirection: "row", justifyContent: "space-between" },
  itemText: { fontSize: 14, color: colors.stone900, flex: 1 },
  itemQty: { fontSize: 14, fontWeight: "600", color: colors.stone900 },
})
