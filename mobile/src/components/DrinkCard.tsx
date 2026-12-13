import { useState } from "react"
import { Image, StyleSheet, Text, View } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { useTranslation } from "react-i18next"
import Toast from "react-native-toast-message"
import { type Drink, MAX_QUANTITY, orderLabel } from "../../../shared/drinks"
import { colors, radius } from "../theme"
import QuantityStepper from "./QuantityStepper"
import { Button, Card, Chip } from "./ui"

interface Props {
  drink: Drink
  onAdd: (label: string, quantity: number) => boolean
}

export default function DrinkCard({ drink, onAdd }: Props) {
  const { t } = useTranslation()
  const [quantity, setQuantity] = useState(1)
  const [virgin, setVirgin] = useState(false)
  const [variantKey, setVariantKey] = useState<string>()

  const variant = drink.variants?.find((v) => v.key === variantKey)
  const ingredientsKey = drink.variants
    ? variant && `drinks.${drink.key}.variants.${variant.key}.ingredients`
    : `drinks.${drink.key}.ingredients`
  const ingredients = ingredientsKey ? (t(ingredientsKey, { returnObjects: true }) as unknown) : null

  const add = () => {
    if (drink.variants && !variant) {
      Toast.show({ type: "error", text1: t("chooseVariant") })
      return
    }
    if (onAdd(orderLabel(drink, variant, virgin), quantity)) setQuantity(1)
  }

  return (
    <Card style={styles.card}>
      <LinearGradient colors={drink.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.art}>
        {drink.image ? <Image source={{ uri: drink.image }} style={StyleSheet.absoluteFill} /> : <Text style={styles.emoji}>{drink.emoji}</Text>}
        {(drink.hasVirgin || drink.category === "shot") && (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{drink.category === "shot" ? t("shots") : `🧃 ${t("virginLabel")}`}</Text>
          </View>
        )}
      </LinearGradient>

      <View style={styles.body}>
        <View>
          <Text style={styles.name}>{drink.name}</Text>
          <Text style={styles.description}>{t(`drinks.${drink.key}.description`)}</Text>
        </View>

        {drink.hasVirgin && (
          <View style={styles.row}>
            <Chip label={t("alcoholicLabel")} active={!virgin} onPress={() => setVirgin(false)} />
            <Chip label={t("virginLabel")} active={virgin} onPress={() => setVirgin(true)} />
          </View>
        )}

        {drink.variants && (
          <View style={[styles.row, { flexWrap: "wrap" }]}>
            {drink.variants.map((v) => (
              <Chip key={v.key} label={t(`variants.${v.key}`)} active={v.key === variantKey} onPress={() => setVariantKey(v.key)} />
            ))}
          </View>
        )}

        {Array.isArray(ingredients) && (
          <Text style={styles.ingredients}>
            <Text style={styles.ingredientsLabel}>{t("ingredients").toUpperCase()}: </Text>
            {ingredients.join(" · ")}
          </Text>
        )}

        <View style={[styles.row, { marginTop: 4, alignItems: "center", gap: 12 }]}>
          <QuantityStepper value={quantity} onChange={setQuantity} max={MAX_QUANTITY} />
          <Button title={t("addToCart")} onPress={add} style={{ flex: 1 }} />
        </View>
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  card: { overflow: "hidden" },
  art: { height: 144, alignItems: "center", justifyContent: "center" },
  emoji: { fontSize: 60 },
  tag: {
    position: "absolute",
    left: 12,
    top: 12,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  tagText: { fontSize: 12, fontWeight: "600", color: colors.stone700 },
  body: { padding: 16, gap: 12 },
  name: { fontSize: 18, fontWeight: "700", color: colors.stone900 },
  description: { fontSize: 14, color: colors.stone500, marginTop: 2 },
  row: { flexDirection: "row", gap: 8 },
  ingredients: { fontSize: 12, lineHeight: 18, color: colors.stone500 },
  ingredientsLabel: { fontWeight: "600", letterSpacing: 0.5, color: colors.stone400 },
})
