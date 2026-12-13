// Small building blocks matching the web app's btn / chip / card / input styles.
import type { ReactNode, Ref } from "react"
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps, type ViewStyle } from "react-native"
import { colors, radius, shadow } from "../theme"

type ButtonVariant = "primary" | "dark" | "ghost"

const buttonColors: Record<ButtonVariant, { bg: string; pressed: string; text: string }> = {
  primary: { bg: colors.amber500, pressed: colors.amber400, text: colors.stone950 },
  dark: { bg: colors.stone900, pressed: colors.stone700, text: colors.white },
  ghost: { bg: colors.stone100, pressed: colors.stone200, text: colors.stone700 },
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
  style,
  large,
  children,
}: {
  title?: string
  onPress: () => void
  variant?: ButtonVariant
  disabled?: boolean
  style?: ViewStyle
  large?: boolean
  children?: ReactNode
}) {
  const c = buttonColors[variant]
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        large && styles.buttonLarge,
        { backgroundColor: pressed ? c.pressed : c.bg, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {title !== undefined && <Text style={[styles.buttonText, large && styles.buttonTextLarge, { color: c.text }]}>{title}</Text>}
      {children}
    </Pressable>
  )
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active ? styles.chipOn : styles.chipOff]}>
      <Text style={[styles.chipText, { color: active ? colors.white : colors.stone600 }]}>{label}</Text>
    </Pressable>
  )
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.card, style]}>{children}</View>
}

export function Input(props: TextInputProps & { ref?: Ref<TextInputInstance> }) {
  return <TextInput placeholderTextColor={colors.stone400} {...props} style={[styles.input, props.style]} />
}

export function Badge({ label, bg, color }: { label: string; bg: string; color: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  buttonLarge: { paddingVertical: 14 },
  buttonText: { fontSize: 16, fontWeight: "600" },
  buttonTextLarge: { fontSize: 17 },
  chip: { borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 7 },
  chipOn: { backgroundColor: colors.stone900 },
  chipOff: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.stone200 },
  chipText: { fontSize: 14, fontWeight: "600" },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.stone200,
    ...shadow,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.stone200,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    color: colors.stone900,
  },
  badge: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 2 },
  badgeText: { fontSize: 12, fontWeight: "700" },
})
