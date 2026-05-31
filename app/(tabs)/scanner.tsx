import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence } from 'react-native-reanimated';
import { useStartNetworkScan, useListNetworkScans, useGetNetworkInfo } from "@/lib/apiClient";

export default function ScannerScreen() {
  const colors = useColors();
  const [isScanning, setIsScanning] = useState(false);
  
  const { data: networkInfo } = useGetNetworkInfo();
  const { data: scans, refetch } = useListNetworkScans();
  const startScan = useStartNetworkScan();

  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (isScanning) {
      pulseScale.value = withRepeat(withTiming(2, { duration: 1500, easing: Easing.out(Easing.ease) }), -1);
      pulseOpacity.value = withRepeat(withSequence(withTiming(0, { duration: 1500 }), withTiming(0.5, { duration: 0 })), -1);
      
      const interval = setInterval(() => {
        refetch();
      }, 2000);
      return () => clearInterval(interval);
    } else {
      pulseScale.value = 1;
      pulseOpacity.value = 0.5;
    }
  }, [isScanning, refetch]);

  const latestScan = scans?.[0];

  useEffect(() => {
    if (isScanning && latestScan?.status !== 'running') {
      setIsScanning(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [latestScan?.status]);

  const handleScan = () => {
    if (!networkInfo?.subnet) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsScanning(true);
    startScan.mutate({ data: { subnet: networkInfo.subnet } }, {
      onError: () => setIsScanning(false)
    });
  };

  const animatedPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return colors.critical;
      case 'high': return colors.high;
      case 'medium': return colors.medium;
      case 'low': return colors.low;
      default: return colors.info;
    }
  };

  const renderDevice = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.deviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push({ pathname: "/scan/[ip]", params: { ip: item.ip, device: JSON.stringify(item) } })}
    >
      <View style={styles.deviceIcon}>
        <Feather name={item.os?.toLowerCase().includes('windows') ? 'monitor' : 'smartphone'} size={24} color={colors.primary} />
      </View>
      <View style={styles.deviceInfo}>
        <Text style={[styles.deviceIp, { color: colors.text }]}>{item.ip}</Text>
        <Text style={[styles.deviceHost, { color: colors.mutedForeground }]}>{item.hostname || item.vendor || 'Unknown Host'}</Text>
      </View>
      <View style={styles.deviceMeta}>
        <View style={[styles.badge, { backgroundColor: getRiskColor(item.riskLevel) + '33' }]}>
          <Text style={[styles.badgeText, { color: getRiskColor(item.riskLevel) }]}>{item.riskLevel.toUpperCase()}</Text>
        </View>
        <Text style={[styles.portsText, { color: colors.mutedForeground }]}>{item.openPorts?.length || 0} ports</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.radarContainer}>
        <Animated.View style={[styles.radarPulse, { backgroundColor: colors.cyanDim, borderColor: colors.primary }, animatedPulseStyle]} />
        <TouchableOpacity 
          style={[styles.radarButton, { backgroundColor: colors.surface2, borderColor: colors.primary }]}
          onPress={handleScan}
          disabled={isScanning}
        >
          <Feather name={isScanning ? "loader" : "wifi"} size={32} color={colors.primary} />
          <Text style={[styles.radarText, { color: colors.primary }]}>{isScanning ? "SCANNING" : "SCAN"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Devices Found ({latestScan?.devices?.length || 0})
        </Text>
        <FlatList
          data={latestScan?.devices || []}
          keyExtractor={(item) => item.ip}
          renderItem={renderDevice}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="target" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No devices found. Start a scan.</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  radarContainer: { height: 240, alignItems: 'center', justifyContent: 'center' },
  radarPulse: { position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 1 },
  radarButton: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, alignItems: 'center', justifyContent: 'center', gap: 8 },
  radarText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  listContainer: { flex: 1, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginBottom: 16 },
  listContent: { gap: 12, paddingBottom: 100 },
  deviceCard: { flexDirection: 'row', padding: 16, borderRadius: 10, borderWidth: 1, alignItems: 'center', gap: 16 },
  deviceIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,212,170,0.1)' },
  deviceInfo: { flex: 1, gap: 4 },
  deviceIp: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  deviceHost: { fontSize: 12, fontFamily: "Inter_500Medium" },
  deviceMeta: { alignItems: 'flex-end', gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  portsText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 16 },
  emptyText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
