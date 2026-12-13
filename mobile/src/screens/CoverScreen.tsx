import { Pressable, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useTranslation } from "react-i18next"
import { LanguageSwitcher } from "../components/Header"
import { Button } from "../components/ui"
import type { ScreenProps } from "../navigation"
import { colors } from "../theme"

const EMOJIS = ["🍹", "🍸", "🥂", "🍋", "🌿", "🍍", "🍒", "🧊"]

export default function CoverScreen({ navigation }: ScreenProps<"Cover">) {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Soft colour glow, as on the web cover page */}
      <View style={[styles.glow, { top: -140, left: -130, backgroundColor: colors.amber500 }]} />
      <View style={[styles.glow, { bottom: -160, right: -110, backgroundColor: colors.rose500, width: 440, height: 440 }]} />

      <View style={styles.header}>
        <Text style={styles.brand}>🍹 {t("appName")}</Text>
        <LanguageSwitcher dark />
      </View>

      <View style={styles.main}>
        <View style={styles.grid}>
          {EMOJIS.map((emoji, i) => (
            <View key={emoji} style={[styles.tile, { transform: [{ rotate: `${i % 2 ? 6 : -6}deg` }] }]}>
              <Text style={styles.tileEmoji}>{emoji}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.title}>{t("welcomeTitle")}</Text>
        <Text style={styles.subtitle}>{t("welcomeSubtitle")}</Text>
        <Button title={`${t("startOrder")} →`} large onPress={() => navigation.navigate("Menu")} style={styles.cta} />
      </View>

      <Pressable onPress={() => navigation.navigate("Bartender")} style={styles.footer}>
        <Text style={styles.footerText}>{t("staffLogin")}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.stone950, overflow: "hidden" },
  glow: { position: "absolute", width: 380, height: 380, borderRadius: 999, opacity: 0.22 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20 },
  brand: { color: colors.white, fontWeight: "700", fontSize: 16 },
  main: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  grid: { flexDirection: "row", flexWrap: "wrap", width: 4 * 64 + 3 * 12, gap: 12, marginBottom: 32 },
  tile: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  tileEmoji: { fontSize: 34 },
  title: { color: colors.white, fontSize: 38, fontWeight: "800", textAlign: "center", letterSpacing: -0.5 },
  subtitle: { color: colors.stone300, fontSize: 18, textAlign: "center", marginTop: 12, lineHeight: 26 },
  cta: { marginTop: 32, alignSelf: "stretch" },
  footer: { padding: 20, alignItems: "center" },
  footerText: { color: colors.stone400, fontSize: 14 },
})
