import React, { useState } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useCheckVulnerabilities } from "@/lib/apiClient";
import * as Haptics from 'expo-haptics';

const CHECKS = ["heartbleed", "shellshock", "poodle", "eternalblue", "redis_noauth"];

export default function VulnCheckerScreen() {
  const colors = useColors();
  const [target, setTarget] = useState("");
  const [port, setPort] = useState("");
  const [selectedChecks, setSelectedChecks] = useState<string[]>(CHECKS);

  const checkVulns = useCheckVulnerabilities();

  const handleCheck = () => {
    if (!target) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    checkVulns.mutate({ 
      data: { 
        target, 
        port: port ? parseInt(port) : undefined,
        checks: selectedChecks
      } 
    });
  };

  const toggleCheck = (c: string) => {
    if (selectedChecks.includes(c)) {
      setSelectedChecks(prev => prev.filter(x => x !== c));
    } else {
      setSelectedChecks(prev => [...prev, c]);
    }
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

        <Text style={[styles.label, { color: colors.text }]}>Port (optional)</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={port}
          onChangeText={setPort}
          placeholder="e.g. 443"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { color: colors.text }]}>Checks to run</Text>
        <View style={styles.checksGrid}>
          {CHECKS.map(c => {
            const isSelected = selectedChecks.includes(c);
            return (
              <TouchableOpacity
                key={c}
                style={[
                  styles.checkChip,
                  { backgroundColor: isSelected ? colors.primary + '33' : colors.surface2, borderColor: isSelected ? colors.primary : colors.border }
                ]}
                onPress={() => toggleCheck(c)}
              >
                <Text style={[styles.checkText, { color: isSelected ? colors.primary : colors.text }]}>{c}</Text>
              </TouchableOpacity>
            )
          })}
        </View>

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primary, opacity: checkVulns.isPending ? 0.7 : 1 }]} 
          onPress={handleCheck}
          disabled={checkVulns.isPending}
        >
          {checkVulns.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Run Checks</Text>
          )}
        </TouchableOpacity>
      </View>

      {checkVulns.data && (
        <View style={[styles.resultsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Findings</Text>
          {checkVulns.data.findings.map((f, i) => (
            <View key={i} style={[styles.findingRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.findingName, { color: colors.text }]}>{f.name}</Text>
                <Text style={[styles.findingDesc, { color: colors.mutedForeground }]}>{f.description}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: f.status === 'vulnerable' ? colors.destructive + '33' : colors.success + '33' }]}>
                <Text style={[styles.statusText, { color: f.status === 'vulnerable' ? colors.destructive : colors.success }]}>
                  {f.status.toUpperCase()}
                </Text>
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
  checksGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  checkChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
  checkText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  btn: { height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  resultsCard: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  findingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingVertical: 12, gap: 12 },
  findingName: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 4 },
  findingDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, fontFamily: "Inter_700Bold" },
});
