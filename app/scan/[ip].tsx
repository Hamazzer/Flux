import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from 'expo-haptics';

export default function DeviceDetailScreen() {
  const { ip, device: deviceJson } = useLocalSearchParams();
  const colors = useColors();
  
  let device: any = null;
  try {
    device = deviceJson ? JSON.parse(deviceJson as string) : null;
  } catch(e) {}

  if (!device) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text }}>Device not found.</Text>
      </View>
    );
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return colors.critical;
      case 'high': return colors.high;
      case 'medium': return colors.medium;
      case 'low': return colors.low;
      default: return colors.info;
    }
  };

  const riskColor = getRiskColor(device.riskLevel);

  const handleAction = (route: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: route as any, params: { target: ip } });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.ip, { color: colors.text }]}>{device.ip}</Text>
        <View style={[styles.badge, { backgroundColor: riskColor + '33', borderColor: riskColor }]}>
          <Text style={[styles.badgeText, { color: riskColor }]}>{device.riskLevel.toUpperCase()} RISK</Text>
        </View>
      </View>

      <View style={styles.infoGrid}>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>MAC ADDRESS</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{device.mac || 'Unknown'}</Text>
        </View>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>HOSTNAME</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{device.hostname || 'Unknown'}</Text>
        </View>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>VENDOR</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{device.vendor || 'Unknown'}</Text>
        </View>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>OS</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{device.os || 'Unknown'}</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Actions</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => handleAction('/tools/ports')}>
          <Feather name="crosshair" size={20} color={colors.primaryForeground} />
          <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Scan Ports</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border }]} onPress={() => handleAction('/tools/vuln')}>
          <Feather name="shield" size={20} color={colors.text} />
          <Text style={[styles.btnText, { color: colors.text }]}>Check Vulns</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Known Open Ports</Text>
      <View style={[styles.portsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {device.openPorts && device.openPorts.length > 0 ? (
          device.openPorts.map((port: number, idx: number) => (
            <View key={port} style={[styles.portRow, idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <Text style={[styles.portNum, { color: colors.primary }]}>{port}</Text>
              <Text style={[styles.portState, { color: colors.success }]}>OPEN</Text>
            </View>
          ))
        ) : (
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No open ports found in quick scan.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 20 },
  header: { alignItems: 'center', paddingVertical: 20, gap: 12 },
  ip: { fontSize: 36, fontFamily: "Inter_700Bold" },
  badge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  badgeText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  infoCard: { width: '48%', padding: 16, borderRadius: 10, borderWidth: 1, gap: 4 },
  infoLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },
  infoValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  actions: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 10, gap: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  portsCard: { borderRadius: 10, borderWidth: 1, padding: 16, gap: 12 },
  portRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  portNum: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  portState: { fontSize: 14, fontFamily: "Inter_700Bold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: 'center', paddingVertical: 20 },
});
