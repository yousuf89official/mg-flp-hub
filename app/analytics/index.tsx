import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabase, useDatabaseReady } from '../../src/contexts/DatabaseContext';
import { useLeaderboard } from '../../src/hooks/useLeaderboard';
import { useSubmissionStats } from '../../src/hooks/useSubmissions';
import { Colors, Spacing, FontSize, BorderRadius, Shadows, PillarColors } from '../../src/constants/theme';

export default function AnalyticsScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const db = useDatabase();
  const router = useRouter();
  const { counts } = useSubmissionStats();
  const { entries } = useLeaderboard('points');

  const [pillarStats, setPillarStats] = useState<{ pillar: string; count: number }[]>([]);
  const [regionStats, setRegionStats] = useState<{ region: string; points: number; count: number }[]>([]);

  useEffect(() => {
    if (!db) return;
    loadStats();
  }, [db]);

  const loadStats = async () => {
    if (!db) return;
    // Content by pillar
    const pStats = await db.getAllAsync<{ pillar: string; count: number }>(
      'SELECT pillar, COUNT(*) as count FROM submissions s JOIN tasks t ON s.taskId = t.id GROUP BY t.pillar'
    ).catch(() => []);
    setPillarStats(pStats);

    // Region aggregation
    const rStats = await db.getAllAsync<{ region: string; points: number; count: number }>(
      "SELECT region, SUM(points) as points, COUNT(*) as count FROM users WHERE role = 'flp' GROUP BY region ORDER BY points DESC"
    ).catch(() => []);
    setRegionStats(rStats);
  };

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  const totalSubmissions = counts.pending + counts.approved + counts.rejected;
  const approvalRate = totalSubmissions > 0 ? Math.round((counts.approved / totalSubmissions) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>HQ Analytics</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pipeline Overview */}
        <Text style={styles.sectionTitle}>Content Pipeline</Text>
        <View style={styles.pipelineRow}>
          <View style={[styles.pipeCard, { backgroundColor: Colors.warningLight }]}>
            <Text style={styles.pipeNumber}>{counts.pending}</Text>
            <Text style={styles.pipeLabel}>Pending</Text>
          </View>
          <View style={[styles.pipeCard, { backgroundColor: Colors.successLight }]}>
            <Text style={styles.pipeNumber}>{counts.approved}</Text>
            <Text style={styles.pipeLabel}>Approved</Text>
          </View>
          <View style={[styles.pipeCard, { backgroundColor: Colors.errorLight }]}>
            <Text style={styles.pipeNumber}>{counts.rejected}</Text>
            <Text style={styles.pipeLabel}>Rejected</Text>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsCard}>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Total Submissions</Text>
            <Text style={styles.metricValue}>{totalSubmissions}</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Approval Rate</Text>
            <Text style={[styles.metricValue, { color: approvalRate >= 50 ? Colors.success : Colors.error }]}>{approvalRate}%</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Active FLPs</Text>
            <Text style={styles.metricValue}>{entries.length}</Text>
          </View>
        </View>

        {/* Top FLPs */}
        <Text style={styles.sectionTitle}>Top Performing FLPs</Text>
        {entries.slice(0, 5).map((entry, idx) => {
          const medals = ['🥇', '🥈', '🥉'];
          return (
            <View key={entry.id} style={styles.flpRow}>
              <Text style={styles.flpRank}>{idx < 3 ? medals[idx] : `#${idx + 1}`}</Text>
              <View style={styles.flpInfo}>
                <Text style={styles.flpName}>{entry.name}</Text>
                <Text style={styles.flpDealer}>{entry.dealerName} · {entry.region}</Text>
              </View>
              <View style={styles.flpStats}>
                <Text style={styles.flpPoints}>{entry.points.toLocaleString('id-ID')} pts</Text>
                <Text style={styles.flpMeta}>{entry.totalViews.toLocaleString('id-ID')} views</Text>
              </View>
            </View>
          );
        })}

        {/* Region Performance */}
        {regionStats.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Regional Performance</Text>
            {regionStats.map((r, i) => (
              <View key={i} style={styles.regionRow}>
                <View style={styles.regionInfo}>
                  <Text style={styles.regionName}>{r.region}</Text>
                  <Text style={styles.regionMeta}>{r.count} FLPs</Text>
                </View>
                <Text style={styles.regionPoints}>{r.points.toLocaleString('id-ID')} pts</Text>
              </View>
            ))}
          </>
        )}

        {/* Content by Pillar */}
        {pillarStats.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Content by Pillar</Text>
            {pillarStats.map((p, i) => {
              const pillar = PillarColors[p.pillar as keyof typeof PillarColors];
              return (
                <View key={i} style={[styles.pillarRow, { backgroundColor: pillar?.bg ?? Colors.borderLight }]}>
                  <Text style={styles.pillarEmoji}>{pillar?.emoji ?? '📌'}</Text>
                  <Text style={[styles.pillarLabel, { color: pillar?.text ?? Colors.text }]}>{pillar?.label ?? p.pillar}</Text>
                  <Text style={[styles.pillarCount, { color: pillar?.text ?? Colors.text }]}>{p.count} submissions</Text>
                </View>
              );
            })}
          </>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.surface,
  },
  backText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: '600' },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  content: { flex: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },

  sectionTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, marginTop: Spacing.xl },

  pipelineRow: { flexDirection: 'row', gap: Spacing.sm },
  pipeCard: {
    flex: 1, borderRadius: BorderRadius.lg, padding: Spacing.lg,
    alignItems: 'center', ...Shadows.sm,
  },
  pipeNumber: { fontSize: FontSize.xxxl, fontWeight: '800', color: Colors.text },
  pipeLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },

  metricsCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginTop: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  metricRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  metricLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  metricValue: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },

  flpRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  flpRank: { fontSize: 18, width: 32, textAlign: 'center' },
  flpInfo: { flex: 1, marginLeft: Spacing.sm },
  flpName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  flpDealer: { fontSize: FontSize.xs, color: Colors.textSecondary },
  flpStats: { alignItems: 'flex-end' },
  flpPoints: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  flpMeta: { fontSize: FontSize.xs, color: Colors.textSecondary },

  regionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    padding: Spacing.md, marginBottom: Spacing.xs,
    borderWidth: 1, borderColor: Colors.border,
  },
  regionInfo: {},
  regionName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  regionMeta: { fontSize: FontSize.xs, color: Colors.textSecondary },
  regionPoints: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },

  pillarRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm,
  },
  pillarEmoji: { fontSize: 20, marginRight: Spacing.sm },
  pillarLabel: { flex: 1, fontSize: FontSize.md, fontWeight: '600' },
  pillarCount: { fontSize: FontSize.sm, fontWeight: '600' },
});
