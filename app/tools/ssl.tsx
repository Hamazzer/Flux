import React, { useState } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useAnalyzeSSL } from "@/lib/apiClient";
import * as Haptics from 'expo-haptics';

export default function SSLAnalyzerScreen() {
  const colors = useColors();
  const [host, setHost] = useState("");
  const [port, setPort] = useState("443");

  const analyzeSSL = useAnalyzeSSL();

  const handleAnalyze = () => {
    if (!host) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    analyzeSSL.mutate({ data: { host, port: parseInt(port) || 443 } });
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return colors.success;
    if (grade.startsWith('B')) return colors.info;
    if (grade.startsWith('C')) return colors.warning;
    return colors.destructive;
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Host</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={host}
          onChangeText={setHost}
          placeholder="example.com"
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="none"
        />

        <Text style={[styles.label, { color: colors.text }]}>Port</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={port}
          onChangeText={setPort}
          placeholder="443"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="numeric"
        />

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors.primary, opacity: analyzeSSL.isPending ? 0.7 : 1 }]} 
          onPress={handleAnalyze}
          disabled={analyzeSSL.isPending}
        >
          {analyzeSSL.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Analyze SSL</Text>
          )}
        </TouchableOpacity>
      </View>

      {analyzeSSL.data && (
        <View style={styles.results}>
          <View style={[styles.gradeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.gradeText, { color: getGradeColor(analyzeSSL.data.grade) }]}>{analyzeSSL.data.grade}</Text>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>OVERALL GRADE</Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Certificate Info</Text>
            <Text style={[styles.infoRow, { color: colors.text }]}><Text style={{ color: colors.mutedForeground }}>Subject: </Text>{analyzeSSL.data.certificate.subject}</Text>
            <Text style={[styles.infoRow, { color: colors.text }]}><Text style={{ color: colors.mutedForeground }}>Issuer: </Text>{analyzeSSL.data.certificate.issuer}</Text>
            <Text style={[styles.infoRow, { color: colors.text }]}><Text style={{ color: colors.mutedForeground }}>Expires: </Text>{analyzeSSL.data.certificate.daysUntilExpiry} days</Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Vulnerabilities</Text>
            <View style={styles.vulnGrid}>
              {Object.entries(analyzeSSL.data.vulnerabilities).map(([key, val]) => (
                <View key={key} style={[styles.vulnBadge, { backgroundColor: val ? colors.destructive + '33' : colors.success + '33' }]}>
                  <Text style={[styles.vulnText, { color: val ? colors.destructive : colors.success }]}>
                    {key.toUpperCase()}: {val ? 'VULNERABLE' : 'SAFE'}
                  </Text>
                </View>
              ))}
            </View>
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
  gradeCard: { padding: 24, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  gradeText: { fontSize: 64, fontFamily: "Inter_700Bold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  infoRow: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  vulnGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vulnBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  vulnText: { fontSize: 12, fontFamily: "Inter_700Bold" },
});
