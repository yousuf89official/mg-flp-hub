import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabaseReady } from '../../src/contexts/DatabaseContext';
import { useLeaderboard, SortBy } from '../../src/hooks/useLeaderboard';
import { useSounds } from '../../src/hooks/useSounds';
import { useHaptics } from '../../src/hooks/useHaptics';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../src/constants/theme';

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const [sortBy, setSortBy] = useState<SortBy>('points');
  const { entries, loading } = useLeaderboard(sortBy);
  const sounds = useSounds();
  const haptics = useHaptics();
  const [hasPlayedFanfare, setHasPlayedFanfare] = useState(false);

  // Play fanfare when user enters and is in top 3
  useEffect(() => {
    if (!hasPlayedFanfare && entries.length > 0 && user) {
      const userIdx = entries.findIndex(e => e.id === user.id);
      if (userIdx >= 0 && userIdx < 3) {
        sounds.playFanfare();
        haptics.success();
        setHasPlayedFanfare(true);
      }
    }
  }, [entries, user, hasPlayedFanfare]);

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  const sortOptions: { key: SortBy; label: string }[] = [
    { key: 'points', label: 'Points' },
    { key: 'views', label: 'Views' },
    { key: 'engagement', label: 'Engagement' },
    { key: 'leads', label: 'Leads' },
  ];

  const medals = ['🥇', '🥈', '🥉'];
  const podiumColors = [Colors.gold, Colors.silver, Colors.bronze];

  const getStatValue = (entry: typeof entries[0]) => {
    switch (sortBy) {
      case 'views': return entry.totalViews.toLocaleString('id-ID');
      case 'engagement': return entry.totalEngagement.toLocaleString('id-ID');
      case 'leads': return entry.totalLeads.toString();
      default: return entry.points.toLocaleString('id-ID');
    }
  };

  const getStatLabel = () => {
    switch (sortBy) {
      case 'views': return 'views';
      case 'engagement': return 'eng';
      case 'leads': return 'leads';
      default: return 'pts';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Scoreboard</Text>
        <Text style={styles.subtitle}>Top performing FLPs across regions</Text>
      </View>

      {/* Top 3 Podium */}
      {!loading && entries.length >= 3 && (
        <View style={styles.podium}>
          {[1, 0, 2].map((idx) => {
            const entry = entries[idx];
            if (!entry) return null;
            const isMe = entry.id === user.id;
            const isFirst = idx === 0;
            return (
              <View key={entry.id} style={[styles.podiumItem, isFirst && styles.podiumFirst]}>
                <Text style={styles.podiumMedal}>{medals[idx]}</Text>
                <View style={[styles.podiumAvatar, { borderColor: podiumColors[idx] }, isMe && styles.podiumAvatarMe]}>
                  <Text style={styles.podiumInitials}>
                    {entry.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </Text>
                </View>
                <Text style={[styles.podiumName, isMe && { color: Colors.primary, fontWeight: '800' }]} numberOfLines={1}>
                  {entry.name}
                </Text>
                <Text style={styles.podiumPoints}>{entry.points.toLocaleString('id-ID')}</Text>
                <Text style={styles.podiumLabel}>points</Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Sort Options */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {sortOptions.map((s) => (
          <TouchableOpacity
            key={s.key}
            style={[styles.filterChip, sortBy === s.key && styles.filterChipActive]}
            onPress={() => { setSortBy(s.key); haptics.light(); }}
          >
            <Text style={[styles.filterChipText, sortBy === s.key && styles.filterChipTextActive]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Full List */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {loading && <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 40 }} />}

        {!loading && entries.map((entry, idx) => {
          const isMe = entry.id === user.id;
          return (
            <View key={entry.id} style={[styles.row, isMe && styles.rowHighlight]}>
              <View style={styles.rankCol}>
                {idx < 3 ? (
                  <Text style={styles.rankMedal}>{medals[idx]}</Text>
                ) : (
                  <Text style={styles.rankNumber}>#{idx + 1}</Text>
                )}
              </View>
              <View style={styles.avatarSmall}>
                <Text style={styles.avatarSmallText}>
                  {entry.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={[styles.rowName, isMe && { color: Colors.primary, fontWeight: '700' }]}>
                  {entry.name} {isMe ? '(You)' : ''}
                </Text>
                <Text style={styles.rowDealer}>{entry.dealerName} · {entry.region}</Text>
              </View>
              <View style={styles.statsCol}>
                <Text style={styles.rowStat}>{getStatValue(entry)}</Text>
                <Text style={styles.rowStatLabel}>{getStatLabel()}</Text>
              </View>
            </View>
          );
        })}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: FontSize.xxxl, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },

  podium: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg, gap: Spacing.md,
  },
  podiumItem: { alignItems: 'center', flex: 1 },
  podiumFirst: { marginBottom: Spacing.lg },
  podiumMedal: { fontSize: 28, marginBottom: Spacing.xs },
  podiumAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center',
    borderWidth: 3,
  },
  podiumAvatarMe: {
    ...Shadows.glow,
  },
  podiumInitials: { color: Colors.textOnPrimary, fontWeight: '800', fontSize: FontSize.lg },
  podiumName: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text, marginTop: Spacing.xs, textAlign: 'center' },
  podiumPoints: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.text, marginTop: 2 },
  podiumLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },

  filterRow: { maxHeight: 44, marginBottom: Spacing.md },
  filterContent: { paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  filterChipTextActive: { color: Colors.textOnPrimary },

  list: { flex: 1, paddingHorizontal: Spacing.xl },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  rowHighlight: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  rankCol: { width: 36, alignItems: 'center' },
  rankMedal: { fontSize: 20 },
  rankNumber: { fontSize: FontSize.md, fontWeight: '700', color: Colors.textSecondary },
  avatarSmall: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center',
    marginLeft: Spacing.xs,
  },
  avatarSmallText: { color: Colors.textOnPrimary, fontWeight: '700', fontSize: FontSize.xs },
  infoCol: { flex: 1, marginLeft: Spacing.sm },
  rowName: { fontSize: FontSize.md, fontWeight: '500', color: Colors.text },
  rowDealer: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 1 },
  statsCol: { alignItems: 'flex-end' },
  rowStat: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.text },
  rowStatLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
});
