import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useTheme } from "@/contexts/ThemeContext";
import { themeOrder, themes, type ThemeId } from "@/constants/themes";

export default function SettingsScreen() {
  const colors = useColors();
  const { themeId, setThemeId } = useTheme();

  const onSelect = (id: ThemeId) => {
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setThemeId(id);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.sectionHeader}>
          <Feather name="droplet" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        </View>
        <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
          Choose the visual style of the toolkit. Your choice is saved on this device.
        </Text>

        <View style={styles.themeList}>
          {themeOrder.map((id) => {
            const meta = themes[id];
            const p = meta.palette;
            const selected = id === themeId;
            return (
              <TouchableOpacity
                key={id}
                activeOpacity={0.85}
                onPress={() => onSelect(id)}
                style={[
                  styles.themeCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: selected ? colors.primary : colors.border,
                    borderWidth: selected ? 2 : 1,
                  },
                ]}
              >
                <View style={[styles.preview, { backgroundColor: p.background, borderColor: p.border }]}>
                  <View style={[styles.previewBar, { backgroundColor: p.card }]}>
                    <View style={[styles.previewDot, { backgroundColor: p.primary }]} />
                    <View style={[styles.previewLine, { backgroundColor: p.surface3 }]} />
                  </View>
                  <View style={styles.previewSwatches}>
                    <View style={[styles.swatch, { backgroundColor: p.primary }]} />
                    <View style={[styles.swatch, { backgroundColor: p.critical }]} />
                    <View style={[styles.swatch, { backgroundColor: p.medium }]} />
                    <View style={[styles.swatch, { backgroundColor: p.low }]} />
                  </View>
                </View>

                <View style={styles.themeInfo}>
                  <View style={styles.themeNameRow}>
                    <Text style={[styles.themeName, { color: colors.text }]}>{meta.name}</Text>
                    {meta.isLight ? (
                      <View style={[styles.lightTag, { backgroundColor: colors.surface2 }]}>
                        <Text style={[styles.lightTagText, { color: colors.mutedForeground }]}>LIGHT</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.themeDesc, { color: colors.mutedForeground }]}>{meta.description}</Text>
                </View>

                <View style={styles.checkWrap}>
                  {selected ? (
                    <Feather name="check-circle" size={22} color={colors.primary} />
                  ) : (
                    <Feather name="circle" size={22} color={colors.border} />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Feather name="info" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Application</Text>
            <Text style={[styles.aboutVal, { color: colors.text }]}>zANTI Pro</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Version</Text>
            <Text style={[styles.aboutVal, { color: colors.text }]}>1.0.0</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Engine</Text>
            <Text style={[styles.aboutVal, { color: colors.text }]}>Network Security Toolkit</Text>
          </View>
        </View>

        <View style={[styles.warnCard, { backgroundColor: colors.cyanDim, borderColor: colors.cyanBorder }]}>
          <Feather name="alert-triangle" size={16} color={colors.primary} />
          <Text style={[styles.warnText, { color: colors.text }]}>
            Use only on networks and systems you own or are explicitly authorized to test.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 16, gap: 12, paddingBottom: 60 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  sectionHint: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  themeList: { gap: 12, marginTop: 4 },
  themeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: 12,
  },
  preview: { width: 64, height: 56, borderRadius: 8, borderWidth: 1, overflow: "hidden", padding: 6, justifyContent: "space-between" },
  previewBar: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 4, padding: 4 },
  previewDot: { width: 8, height: 8, borderRadius: 4 },
  previewLine: { flex: 1, height: 4, borderRadius: 2 },
  previewSwatches: { flexDirection: "row", gap: 4 },
  swatch: { flex: 1, height: 8, borderRadius: 2 },
  themeInfo: { flex: 1, gap: 4 },
  themeNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  themeName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  lightTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  lightTagText: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  themeDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  checkWrap: { width: 24, alignItems: "center" },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12, marginTop: 4 },
  aboutRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  aboutKey: { fontSize: 13, fontFamily: "Inter_400Regular" },
  aboutVal: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  warnCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 10, borderWidth: 1, marginTop: 16 },
  warnText: { flex: 1, fontSize: 12, fontFamily: "Inter_500Medium", lineHeight: 17 },
});
