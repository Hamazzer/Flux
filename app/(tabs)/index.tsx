import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useGetNetworkInfo, useListNetworkScans } from "@/lib/apiClient";

export default function DashboardScreen() {
  const colors = useColors();
  const { data: networkInfo, isLoading: loadingNetwork } = useGetNetworkInfo();
  const { data: scans } = useListNetworkScans();

  const latestScan = scans?.[0];
  const devicesFound = latestScan?.totalDevices || 0;
  
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let openPortsCount = 0;

  if (latestScan?.devices) {
    latestScan.devices.forEach(d => {
      openPortsCount += d.openPorts?.length || 0;
      if (d.riskLevel === "critical") criticalCount++;
      else if (d.riskLevel === "high") highCount++;
      else if (d.riskLevel === "medium") mediumCount++;
    });
  }

  const QuickAction = ({ icon, title, route }: { icon: any; title: string; route: any }) => (
    <TouchableOpacity 
      style={[styles.actionBtn, { backgroundColor: colors.surface2, borderColor: colors.border }]}
      onPress={() => router.push(route)}
    >
      <Feather name={icon} size={24} color={colors.primary} />
      <Text style={[styles.actionText, { color: colors.text }]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
          <TouchableOpacity onPress={() => router.push("/settings")} hitSlop={12}>
            <Feather name="settings" size={24} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Network Info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="globe" size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Network Interface</Text>
          </View>
          {loadingNetwork ? (
            <ActivityIndicator color={colors.primary} style={{ padding: 20 }} />
          ) : (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>LOCAL IP</Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{networkInfo?.localIp || "--"}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>SUBNET</Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{networkInfo?.subnet || "--"}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>GATEWAY</Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{networkInfo?.gateway || "--"}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Quick Stats */}
        <View style={styles.gridRow}>
          <View style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.gridValue, { color: colors.primary }]}>{devicesFound}</Text>
            <Text style={[styles.gridLabel, { color: colors.mutedForeground }]}>Devices Found</Text>
          </View>
          <View style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.gridValue, { color: colors.primary }]}>{openPortsCount}</Text>
            <Text style={[styles.gridLabel, { color: colors.mutedForeground }]}>Open Ports</Text>
          </View>
          <View style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.gridValue, { color: colors.critical }]}>{criticalCount}</Text>
            <Text style={[styles.gridLabel, { color: colors.mutedForeground }]}>Critical Risks</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <QuickAction icon="wifi" title="Scan Network" route="/(tabs)/scanner" />
          <QuickAction icon="shield" title="Port Scanner" route="/tools/ports" />
          <QuickAction icon="lock" title="SSL Check" route="/tools/ssl" />
          <QuickAction icon="search" title="CVE Search" route="/(tabs)/cve" />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 16, gap: 20, paddingBottom: 100 },
  header: { marginBottom: 4, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 16 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", justifyContent: "space-between" },
  statItem: { flex: 1, gap: 4 },
  statLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  statValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  gridRow: { flexDirection: "row", gap: 12 },
  gridCard: { flex: 1, padding: 16, borderRadius: 10, borderWidth: 1, alignItems: "center", gap: 8 },
  gridValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
  gridLabel: { fontSize: 12, fontFamily: "Inter_500Medium", textAlign: "center" },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  actionBtn: { width: '48%', padding: 16, borderRadius: 10, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  actionText: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
});
