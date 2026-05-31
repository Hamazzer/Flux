import React, { useState } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { useStartPortScan } from "@/lib/apiClient";
import * as Haptics from 'expo-haptics';

export default function PortScannerScreen() {
  const params = useLocalSearchParams();
  const colors = useColors();
  const [target, setTarget] = useState((params.target as string) || "");
  const [portRange, setPortRange] = useState("1-1024");
  const [scanType, setScanType] = useState<"tcp"|"udp"|"syn">("tcp");

  const startScan = useStartPortScan();

  const handleScan = () => {
    if (!target) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startScan.mutate({ data: { target, portRange, scanType } });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Target IP / Hostname</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={target}
          onChangeText={setTarget}
          placeholder="192.168.1.1"
          placeholderTextColor={colors.mutedForeground}
        />

        <Text style={[styles.label, { color: colors.text }]}>Port Range</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={portRange}
          onChangeText={setPortRange}
          placeholder="1-1024 or 80,443"
          placeholderTextColor={colors.mutedForeground}
        />

        <Text style={[styles.label, { color: colors.text }]}>Scan Type</Text>
        <View style={styles.row}>
          {(["tcp", "udp", "syn"] as const).map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.chip,
                { backgroundColor: scanType === type ? colors.primary : colors.surface2, borderColor: colors.border }
              ]}
              onPress={() => setScanType(type)}
            >
              <Text style={[styles.chipText, { color: scanType === type ? colors.primaryForeground : colors.text }]}>
                {type.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primary, opacity: startScan.isPending ? 0.7 : 1 }]} 
          onPress={handleScan}
          disabled={startScan.isPending}
        >
          {startScan.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Start Scan</Text>
          )}
        </TouchableOpacity>
      </View>

      {startScan.data && (
        <View style={[styles.resultsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.resultsTitle, { color: colors.text }]}>Results ({startScan.data.openCount} open)</Text>
          {startScan.data.ports.map((p, i) => (
            <View key={i} style={[styles.portRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View>
                <Text style={[styles.portNum, { color: colors.primary }]}>{p.port}/{p.protocol}</Text>
                <Text style={[styles.service, { color: colors.mutedForeground }]}>{p.service || 'unknown'}</Text>
              </View>
              <View style={[styles.stateBadge, { backgroundColor: p.state === 'open' ? colors.success + '33' : colors.warning + '33' }]}>
                <Text style={[styles.stateText, { color: p.state === 'open' ? colors.success : colors.warning }]}>{p.state.toUpperCase()}</Text>
              </View>
            </View>
          ))}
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
  row: { flexDirection: "row", gap: 8 },
  chip: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, alignItems: "center" },
  chipText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  btn: { height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  resultsCard: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  resultsTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  portRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12 },
  portNum: { fontSize: 16, fontFamily: "Inter_700Bold" },
  service: { fontSize: 12, fontFamily: "Inter_400Regular" },
  stateBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  stateText: { fontSize: 10, fontFamily: "Inter_700Bold" },
});
