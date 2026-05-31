import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSearchCVE } from "@/lib/apiClient";

export default function CVEScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading } = useSearchCVE({
    q: debouncedQuery || undefined,
    severity: severityFilter || undefined,
    limit: 50,
    offset: 0,
  });

  const severities = ["Critical", "High", "Medium"];

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case "Critical": return colors.critical;
      case "High": return colors.high;
      case "Medium": return colors.medium;
      case "Low": return colors.low;
      default: return colors.info;
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/cve/${item.id}`)}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cveId, { color: colors.primary }]}>{item.id}</Text>
        <View style={[styles.badge, { backgroundColor: getSeverityColor(item.severity) + '33' }]}>
          <Text style={[styles.badgeText, { color: getSeverityColor(item.severity) }]}>{item.severity}</Text>
        </View>
      </View>
      <Text style={[styles.component, { color: colors.text }]}>{item.component} - {item.type}</Text>
      <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>{item.description}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>CVE Database</Text>
      </View>
      
      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: colors.surface2, borderColor: colors.border }]}>
          <Feather name="search" size={20} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search CVEs, components..."
            placeholderTextColor={colors.mutedForeground}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null}
        </View>
        <View style={styles.filters}>
          <TouchableOpacity
            style={[
              styles.filterChip,
              { backgroundColor: severityFilter === null ? colors.primary : colors.surface2, borderColor: colors.border }
            ]}
            onPress={() => setSeverityFilter(null)}
          >
            <Text style={[styles.filterText, { color: severityFilter === null ? colors.primaryForeground : colors.text }]}>All</Text>
          </TouchableOpacity>
          {severities.map(sev => (
            <TouchableOpacity
              key={sev}
              style={[
                styles.filterChip,
                { backgroundColor: severityFilter === sev ? getSeverityColor(sev) : colors.surface2, borderColor: colors.border }
              ]}
              onPress={() => setSeverityFilter(sev === severityFilter ? null : sev)}
            >
              <Text style={[styles.filterText, { color: severityFilter === sev ? "#fff" : colors.text }]}>{sev}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : (
        <FlatList
          data={data?.entries || []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="shield" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No vulnerabilities found.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  searchContainer: { paddingHorizontal: 16, gap: 12, marginBottom: 16 },
  searchBox: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, height: 48, borderRadius: 10, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 16 },
  filters: { flexDirection: "row", gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  listContent: { paddingHorizontal: 16, gap: 12, paddingBottom: 100 },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 8 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cveId: { fontSize: 16, fontFamily: "Inter_700Bold" },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  component: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  desc: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 60, gap: 16 },
  emptyText: { fontSize: 16, fontFamily: "Inter_500Medium" },
});
