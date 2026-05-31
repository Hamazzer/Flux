import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useStartCredentialAudit, useGetCrackJob, getGetCrackJobQueryKey } from "@/lib/apiClient";
import * as Haptics from 'expo-haptics';

export default function CredentialAuditorScreen() {
  const colors = useColors();
  const [target, setTarget] = useState("");
  const [protocol, setProtocol] = useState<"ssh"|"ftp"|"http">("ssh");
  const [port, setPort] = useState("22");
  const [username, setUsername] = useState("admin");
  const [wordlist, setWordlist] = useState<"top10"|"top100"|"rockyou_1k">("top10");
  
  const [jobId, setJobId] = useState<string | null>(null);

  const startJob = useStartCredentialAudit();
  const { data: job } = useGetCrackJob(jobId || "", {
    query: { enabled: !!jobId, refetchInterval: 1000, queryKey: getGetCrackJobQueryKey(jobId || "") },
  });

  const handleStart = () => {
    if (!target) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startJob.mutate({
      data: {
        target,
        protocol,
        port: parseInt(port) || 22,
        username,
        passWordlist: wordlist as any
      }
    }, {
      onSuccess: (res) => setJobId(res.id)
    });
  };

  const isRunning = job?.status === 'running' || job?.status === 'queued';

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Target IP</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={target}
          onChangeText={setTarget}
          placeholder="192.168.1.1"
          placeholderTextColor={colors.mutedForeground}
        />

        <Text style={[styles.label, { color: colors.text }]}>Protocol / Port</Text>
        <View style={styles.row}>
          {(["ssh", "ftp", "http"] as const).map(p => (
            <TouchableOpacity
              key={p}
              style={[
                styles.chip,
                { backgroundColor: protocol === p ? colors.primary : colors.surface2, borderColor: colors.border }
              ]}
              onPress={() => { setProtocol(p); setPort(p === "ssh" ? "22" : p === "ftp" ? "21" : "80"); }}
            >
              <Text style={[styles.chipText, { color: protocol === p ? colors.primaryForeground : colors.text }]}>{p.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text, marginTop: 8 }]}
          value={port}
          onChangeText={setPort}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { color: colors.text }]}>Username</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.border, color: colors.text }]}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <Text style={[styles.label, { color: colors.text }]}>Wordlist</Text>
        <View style={styles.row}>
          {(["top10", "top100", "rockyou_1k"] as const).map(w => (
            <TouchableOpacity
              key={w}
              style={[
                styles.chip,
                { backgroundColor: wordlist === w ? colors.primary : colors.surface2, borderColor: colors.border }
              ]}
              onPress={() => setWordlist(w)}
            >
              <Text style={[styles.chipText, { color: wordlist === w ? colors.primaryForeground : colors.text }]}>{w}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: isRunning ? colors.destructive : colors.primary }]} 
          onPress={handleStart}
          disabled={isRunning}
        >
          <Text style={[styles.btnText, { color: colors.primaryForeground }]}>{isRunning ? "Running..." : "Start Audit"}</Text>
        </TouchableOpacity>
      </View>

      {job && (
        <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statusText, { color: colors.text }]}>Status: <Text style={{ color: colors.primary }}>{job.status.toUpperCase()}</Text></Text>
          <View style={[styles.progressBarBg, { backgroundColor: colors.surface2 }]}>
            <View style={[styles.progressBarFill, { backgroundColor: colors.primary, width: `${job.progress}%` }]} />
          </View>
          <Text style={[styles.attemptsText, { color: colors.mutedForeground }]}>{job.attempts} attempts</Text>

          {job.found && job.found.length > 0 && (
            <View style={styles.credsContainer}>
              <Text style={[styles.sectionTitle, { color: colors.success }]}>Credentials Found!</Text>
              {job.found.map((c, i) => (
                <View key={i} style={[styles.credBox, { backgroundColor: colors.success + '22', borderColor: colors.success }]}>
                  <Text style={[styles.credText, { color: colors.success }]}>{c.username} : {c.password}</Text>
                </View>
              ))}
            </View>
          )}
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
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  btn: { height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  progressCard: { padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  statusText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  progressBarBg: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressBarFill: { height: "100%" },
  attemptsText: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "right" },
  credsContainer: { marginTop: 16, gap: 8 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  credBox: { padding: 12, borderRadius: 8, borderWidth: 1 },
  credText: { fontSize: 16, fontFamily: "Inter_600SemiBold", letterSpacing: 1 },
});
