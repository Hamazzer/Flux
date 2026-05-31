import React, { useState } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useDnsLookup, useReverseDNS, useWhoisLookup } from "@/lib/apiClient";
import * as Haptics from 'expo-haptics';

export default function DNSReconScreen() {
  const colors = useColors();
  const [mode, setMode] = useState<"lookup"|"reverse"|"whois">("lookup");
  const [target, setTarget] = useState("");

  const dnsLookup = useDnsLookup();
  const reverseDNS = useReverseDNS();
  const whoisLookup = useWhoisLookup();

  const isPending = dnsLookup.isPending || reverseDNS.isPending || whoisLookup.isPending;

  const handleRun = () => {
    if (!target) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (mode === "lookup") dnsLookup.mutate({ data: { domain: target } });
    if (mode === "reverse") reverseDNS.mutate({ data: { ip: target } });
    if (mode === "whois") whoisLookup.mutate({ data: { target } });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.segmentCtrl}>
          {(["lookup", "reverse", "whois"] as const).map(m => (
            <TouchableOpacity
              key={m}
              style={[
                styles.segmentBtn,
                { backgroundColor: mode === m ? colors.primary : colors.surface2, borderColor: colors.border }
              ]}
              onPress={() => { setMode(m); setTarget(""); }}
            >
              <Text style={[styles.segmentText, { color: mode === m ? colors.primaryForeground : colors.text }]}>
                {m.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Target</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={target}
          onChangeText={setTarget}
          placeholder={mode === "reverse" ? "8.8.8.8" : "example.com"}
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="none"
        />

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primary, opacity: isPending ? 0.7 : 1 }]} 
          onPress={handleRun}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Execute</Text>
          )}
        </TouchableOpacity>
      </View>

      {mode === "lookup" && dnsLookup.data && (
        <View style={[styles.resultsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>DNS Records</Text>
          {dnsLookup.data.records.map((r, i) => (
            <View key={i} style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View style={[styles.typeBadge, { backgroundColor: colors.accent }]}>
                <Text style={[styles.typeText, { color: colors.accentForeground }]}>{r.type}</Text>
              </View>
              <Text style={[styles.recordValue, { color: colors.text }]} selectable>{r.value}</Text>
            </View>
          ))}
        </View>
      )}

      {mode === "reverse" && reverseDNS.data && (
        <View style={[styles.resultsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Hostnames</Text>
          {reverseDNS.data.hostnames.map((h, i) => (
            <Text key={i} style={[styles.recordValue, { color: colors.text, paddingVertical: 8 }]} selectable>{h}</Text>
          ))}
        </View>
      )}

      {mode === "whois" && whoisLookup.data && (
        <View style={[styles.resultsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Whois Data</Text>
          <Text style={[styles.rawText, { color: colors.text }]} selectable>{whoisLookup.data.rawText}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16 },
  card: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  segmentCtrl: { flexDirection: "row", gap: 8, marginBottom: 8 },
  segmentBtn: { flex: 1, paddingVertical: 8, borderRadius: 6, borderWidth: 1, alignItems: "center" },
  segmentText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  input: { height: 48, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, fontFamily: "Inter_400Regular", fontSize: 16 },
  btn: { height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  resultsCard: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 12 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  typeText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  recordValue: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  rawText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
