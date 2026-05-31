import React from "react";
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, Linking, TouchableOpacity } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useGetCVE, getGetCVEQueryKey } from "@/lib/apiClient";
import { Feather } from "@expo/vector-icons";

export default function CVEDetailScreen() {
  const { id } = useLocalSearchParams();
  const colors = useColors();
  const { data: cve, isLoading } = useGetCVE(id as string, {
    query: { enabled: !!id, queryKey: getGetCVEQueryKey(id as string) },
  });

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!cve) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text }}>CVE not found.</Text>
      </View>
    );
  }

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case "Critical": return colors.critical;
      case "High": return colors.high;
      case "Medium": return colors.medium;
      case "Low": return colors.low;
      default: return colors.info;
    }
  };

  const sevColor = getSeverityColor(cve.severity);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.cveId, { color: colors.text }]}>{cve.id}</Text>
        <View style={[styles.badge, { backgroundColor: sevColor + '33', borderColor: sevColor }]}>
          <Text style={[styles.badgeText, { color: sevColor }]}>{cve.severity.toUpperCase()} ({cve.cvss || 'N/A'})</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>COMPONENT</Text>
        <Text style={[styles.value, { color: colors.text }]}>{cve.component}</Text>
        
        <View style={styles.divider} />
        
        <Text style={[styles.label, { color: colors.mutedForeground }]}>VULNERABILITY TYPE</Text>
        <Text style={[styles.value, { color: colors.text }]}>{cve.type}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
        <Text style={[styles.description, { color: colors.text }]}>{cve.description}</Text>
      </View>

      {cve.references && cve.references.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>References</Text>
          {cve.references.map((ref, i) => (
            <TouchableOpacity 
              key={i} 
              style={[styles.refRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
              onPress={() => Linking.openURL(ref)}
            >
              <Feather name="external-link" size={16} color={colors.primary} />
              <Text style={[styles.refText, { color: colors.primary }]} numberOfLines={1}>{ref}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16 },
  header: { alignItems: 'center', paddingVertical: 16, gap: 12 },
  cveId: { fontSize: 32, fontFamily: "Inter_700Bold" },
  badge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  badgeText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 8 },
  label: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },
  value: { fontSize: 16, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginVertical: 8, backgroundColor: 'rgba(255,255,255,0.1)' },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  refRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  refText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
});
