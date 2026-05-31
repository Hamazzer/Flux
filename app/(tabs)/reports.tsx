import React from "react";
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { useListReports, useDeleteReport, getListReportsQueryKey } from "@/lib/apiClient";
import { useQueryClient } from "@tanstack/react-query";

export default function ReportsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: reports, isLoading } = useListReports();
  const deleteReport = useDeleteReport();

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Report",
      "Are you sure you want to delete this report?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => {
            deleteReport.mutate({ reportId: id }, {
              onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() });
              }
            });
          }
        }
      ]
    );
  };

  const getRiskColor = (score: number) => {
    if (score >= 90) return colors.critical;
    if (score >= 70) return colors.high;
    if (score >= 40) return colors.medium;
    return colors.low;
  };

  const renderItem = ({ item }: { item: any }) => {
    const riskColor = getRiskColor(item.riskScore);
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
            <Text style={[styles.target, { color: colors.mutedForeground }]}>{item.target}</Text>
          </View>
          <View style={[styles.scoreBadge, { backgroundColor: riskColor + '33', borderColor: riskColor }]}>
            <Text style={[styles.scoreText, { color: riskColor }]}>{item.riskScore}</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <Text style={[styles.stat, { color: colors.critical }]}>{item.criticalCount} Crit</Text>
          <Text style={[styles.stat, { color: colors.high }]}>{item.highCount} High</Text>
          <Text style={[styles.stat, { color: colors.medium }]}>{item.mediumCount} Med</Text>
          <Text style={[styles.stat, { color: colors.low }]}>{item.lowCount} Low</Text>
        </View>
        <Text style={[styles.date, { color: colors.mutedForeground }]}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Feather name="trash-2" size={20} color={colors.destructive} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Reports</Text>
      </View>
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : (
        <FlatList
          data={reports || []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="file-text" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No reports saved.</Text>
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
  headerTitle: { fontSize: 28, fontFamily: "Inter_700Bold" },
  listContent: { padding: 16, gap: 12, paddingBottom: 100 },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12, position: 'relative' },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 16 },
  title: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  target: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  scoreBadge: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  scoreText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  statsRow: { flexDirection: "row", gap: 12 },
  stat: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  date: { fontSize: 12, fontFamily: "Inter_400Regular" },
  deleteBtn: { position: 'absolute', right: 16, bottom: 16, padding: 4 },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 60, gap: 16 },
  emptyText: { fontSize: 16, fontFamily: "Inter_500Medium" },
});
