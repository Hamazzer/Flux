import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";

const TOOLS = [
  { id: "ports", title: "Port Scanner", desc: "Discover open ports & services", icon: "crosshair", route: "/tools/ports" },
  { id: "ssl", title: "SSL Analyzer", desc: "Audit TLS/SSL configurations", icon: "lock", route: "/tools/ssl" },
  { id: "http", title: "HTTP Audit", desc: "Check HTTP security headers", icon: "globe", route: "/tools/http" },
  { id: "dns", title: "DNS Recon", desc: "Lookup & reverse DNS queries", icon: "server", route: "/tools/dns" },
  { id: "vuln", title: "Vuln Checker", desc: "Scan for known vulnerabilities", icon: "shield", route: "/tools/vuln" },
  { id: "crack", title: "Credential Auditor", desc: "Test common passwords", icon: "key", route: "/tools/crack" },
];

export default function ToolsScreen() {
  const colors = useColors();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Toolkit</Text>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.grid}>
          {TOOLS.map((tool) => (
            <TouchableOpacity 
              key={tool.id}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(tool.route as any)}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.cyanDim }]}>
                <Feather name={tool.icon as any} size={24} color={colors.primary} />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{tool.title}</Text>
              <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>{tool.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { padding: 16, paddingBottom: 0 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  container: { padding: 16, paddingBottom: 100 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  card: { width: '48%', padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  iconBox: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  cardDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
});
