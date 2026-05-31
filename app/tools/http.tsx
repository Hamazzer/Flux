import React, { useState } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useAuditHTTP } from "@/lib/apiClient";
import * as Haptics from 'expo-haptics';

export default function HTTPAuditScreen() {
  const colors = useColors();
  const [url, setUrl] = useState("https://");

  const auditHTTP = useAuditHTTP();

  const handleAudit = () => {
    if (!url || url === "https://") return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    auditHTTP.mutate({ data: { url } });
  };

  const getStatusColor = (status: string) => {
    if (status === 'present') return colors.success;
    if (status === 'missing') return colors.destructive;
    return colors.warning;
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Target URL</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={url}
          onChangeText={setUrl}
          placeholder="https://example.com"
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="none"
          keyboardType="url"
        />

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primary, opacity: auditHTTP.isPending ? 0.7 : 1 }]} 
          onPress={handleAudit}
          disabled={auditHTTP.isPending}
        >
          {auditHTTP.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Audit Headers</Text>
          )}
        </TouchableOpacity>
      </View>

      {auditHTTP.data && (
        <View style={styles.results}>
          <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.scoreValue, { color: auditHTTP.data.score > 70 ? colors.success : colors.warning }]}>{auditHTTP.data.score}/100</Text>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>SECURITY SCORE</Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Headers</Text>
            {auditHTTP.data.headers.map((h, i) => (
              <View key={i} style={[styles.headerRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.headerName, { color: colors.text }]}>{h.name}</Text>
                  <Text style={[styles.headerDesc, { color: colors.mutedForeground }]}>{h.description}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(h.status) + '33' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(h.status) }]}>{h.status.toUpperCase()}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16 },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  input: { height: 48, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, fontFamily: "Inter_400Regular", fontSize: 16 },
  btn: { height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  results: { gap: 16 },
  scoreCard: { padding: 24, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  scoreValue: { fontSize: 48, fontFamily: "Inter_700Bold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingVertical: 12, gap: 12 },
  headerName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  headerDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontFamily: "Inter_700Bold" },
});
