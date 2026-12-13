import { Pressable, StyleSheet, Text, View } from "react-native"
import { colors, radius } from "../theme"

interface Props {
  value: number
  onChange: (value: number) => void
  min?: number
  max: number
  size?: "sm" | "md"
}

export default function QuantityStepper({ value, onChange, min = 1, max, size = "md" }: Props) {
  const box = size === "sm" ? 32 : 40
  const step = (delta: number, disabled: boolean, label: string) => (
    <Pressable
      onPress={() => onChange(value + delta)}
      disabled={disabled}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        { width: box, height: box, opacity: disabled ? 0.3 : 1 },
        pressed && { backgroundColor: colors.white },
      ]}
    >
      <Text style={[styles.symbol, size === "sm" && { fontSize: 16 }]}>{delta < 0 ? "−" : "+"}</Text>
    </Pressable>
  )

  return (
    <View style={styles.wrap}>
      {step(-1, value <= min, "Decrease")}
      <Text style={styles.value}>{value}</Text>
      {step(1, value >= max, "Increase")}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center", backgroundColor: colors.stone100, borderRadius: radius.md, padding: 2 },
  button: { alignItems: "center", justifyContent: "center", borderRadius: 8 },
  symbol: { fontSize: 18, fontWeight: "700", color: colors.stone700 },
  value: { width: 28, textAlign: "center", fontWeight: "600", fontSize: 15, color: colors.stone900, fontVariant: ["tabular-nums"] },
})
