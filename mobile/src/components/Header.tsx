import type { ReactNode } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useTranslation } from "react-i18next"
import { LANGUAGES } from "../../../shared/translations"
import { colors, radius } from "../theme"

export function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { i18n } = useTranslation()
  return (
    <View style={[styles.switcher, { backgroundColor: dark ? "rgba(255,255,255,0.1)" : colors.stone100 }]}>
      {LANGUAGES.map((lang) => {
        const active = i18n.resolvedLanguage === lang
        const bg = active ? (dark ? colors.white : colors.stone900) : "transparent"
        const fg = active ? (dark ? colors.stone900 : colors.white) : dark ? "rgba(255,255,255,0.7)" : colors.stone500
        return (
          <Pressable key={lang} onPress={() => i18n.changeLanguage(lang)} style={[styles.lang, { backgroundColor: bg }]}>
            <Text style={[styles.langText, { color: fg }]}>{lang.toUpperCase()}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export default function Header({ onHome, right }: { onHome: () => void; right?: ReactNode }) {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <Pressable onPress={onHome} style={styles.brand}>
        <Text style={styles.brandEmoji}>🍹</Text>
        <Text style={styles.brandText}>{t("appName")}</Text>
      </Pressable>
      <View style={styles.right}>
        {right}
        <LanguageSwitcher />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: colors.stone50,
    borderBottomWidth: 1,
    borderBottomColor: colors.stone200,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
  brandEmoji: { fontSize: 20 },
  brandText: { fontWeight: "700", fontSize: 16, color: colors.stone900 },
  right: { flexDirection: "row", alignItems: "center", gap: 10 },
  switcher: { flexDirection: "row", borderRadius: radius.full, padding: 2 },
  lang: { borderRadius: radius.full, paddingHorizontal: 9, paddingVertical: 4 },
  langText: { fontSize: 12, fontWeight: "700" },
})
