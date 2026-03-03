import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabaseReady } from '../../src/contexts/DatabaseContext';
import { useTasks } from '../../src/hooks/useTasks';
import { useSubmissions, useSubmissionStats } from '../../src/hooks/useSubmissions';
import { useLeaderboard } from '../../src/hooks/useLeaderboard';
import { useNotifications } from '../../src/hooks/useNotifications';
import { Colors, Spacing, FontSize, BorderRadius, Shadows, PillarColors, StatusColors } from '../../src/constants/theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();

  if (!user || !dbReady) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greeting}>Selamat datang,</Text>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.dealerName}>{user.dealerName}</Text>
            </View>
            <TouchableOpacity style={styles.avatarCircle} onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.avatarText}>
                {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Points Card (FLP only) */}
          {user.role === 'flp' && (
            <View style={styles.pointsCard}>
              <View style={styles.pointsRow}>
                <View style={styles.pointCol}>
                  <Text style={styles.pointsLabel}>Total Points</Text>
                  <Text style={styles.pointsValue}>{user.points.toLocaleString('id-ID')}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.pointCol}>
                  <Text style={styles.pointsLabel}>Rank</Text>
                  <Text style={styles.pointsValue}>#{user.rank}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.pointCol}>
                  <Text style={styles.pointsLabel}>Region</Text>
                  <Text style={styles.pointsValue}>{user.region}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Quick Actions (FLP) */}
        {user.role === 'flp' && (
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(tabs)/content')} activeOpacity={0.7}>
              <View style={[styles.quickIcon, { backgroundColor: '#EFF6FF' }]}>
                <Text style={{ fontSize: 20 }}>📝</Text>
              </View>
              <Text style={styles.quickLabel}>Templates</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(tabs)/tasks')} activeOpacity={0.7}>
              <View style={[styles.quickIcon, { backgroundColor: '#FEF3C7' }]}>
                <Text style={{ fontSize: 20 }}>📋</Text>
              </View>
              <Text style={styles.quickLabel}>My Tasks</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(tabs)/leaderboard')} activeOpacity={0.7}>
              <View style={[styles.quickIcon, { backgroundColor: '#FDF2F8' }]}>
                <Text style={{ fontSize: 20 }}>🏆</Text>
              </View>
              <Text style={styles.quickLabel}>Scoreboard</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/training')} activeOpacity={0.7}>
              <View style={[styles.quickIcon, { backgroundColor: '#ECFDF5' }]}>
                <Text style={{ fontSize: 20 }}>📖</Text>
              </View>
              <Text style={styles.quickLabel}>Training</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Dealer/HQ Stats */}
        {(user.role === 'dealer' || user.role === 'hq') && <DealerStats />}

        {/* Tasks Section */}
        <TasksSection userId={user.id} role={user.role} />

        {/* Top Performers */}
        {user.role === 'flp' && <TopPerformers userId={user.id} />}

        {/* HQ: Analytics Link */}
        {user.role === 'hq' && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.analyticsCard}
              onPress={() => router.push('/analytics')}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 28 }}>📊</Text>
              <View style={{ flex: 1, marginLeft: Spacing.md }}>
                <Text style={styles.analyticsTitle}>HQ Analytics Dashboard</Text>
                <Text style={styles.analyticsDesc}>Content pipeline, FLP performance & regional insights</Text>
              </View>
              <Text style={{ fontSize: 20, color: Colors.textLight }}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function DealerStats() {
  const { counts } = useSubmissionStats();
  return (
    <View style={styles.statsGrid}>
      <View style={[styles.statCard, { backgroundColor: Colors.warningLight }]}>
        <Text style={styles.statNumber}>{counts.pending}</Text>
        <Text style={styles.statLabel}>Pending</Text>
      </View>
      <View style={[styles.statCard, { backgroundColor: Colors.successLight }]}>
        <Text style={styles.statNumber}>{counts.approved}</Text>
        <Text style={styles.statLabel}>Approved</Text>
      </View>
      <View style={[styles.statCard, { backgroundColor: Colors.errorLight }]}>
        <Text style={styles.statNumber}>{counts.rejected}</Text>
        <Text style={styles.statLabel}>Rejected</Text>
      </View>
    </View>
  );
}

function TasksSection({ userId, role }: { userId: string; role: string }) {
  const router = useRouter();
  const isManager = role === 'dealer' || role === 'hq';
  const { tasks } = useTasks(isManager ? undefined : userId);
  const { submissions } = useSubmissions(undefined, isManager ? 'pending' : 'all');

  const displayItems = isManager ? submissions.slice(0, 3) : tasks.filter(t => t.status !== 'approved').slice(0, 3);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{isManager ? 'Pending Reviews' : 'Your Tasks'}</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/tasks')}>
          <Text style={styles.seeAll}>See all ›</Text>
        </TouchableOpacity>
      </View>

      {displayItems.length === 0 ? (
        <Text style={styles.emptyText}>
          {isManager ? 'No pending reviews' : 'No active tasks'}
        </Text>
      ) : isManager ? (
        submissions.slice(0, 3).map((sub: any) => (
          <View key={sub.id} style={styles.taskCard}>
            <View style={styles.taskHeader}>
              <Text style={styles.taskTitle} numberOfLines={1}>{sub.title}</Text>
              <View style={[styles.statusBadge, { backgroundColor: Colors.warningLight }]}>
                <Text style={[styles.statusText, { color: Colors.warning }]}>Pending</Text>
              </View>
            </View>
            <Text style={styles.taskMeta}>By {sub.flpName} · {new Date(sub.submittedAt).toLocaleDateString('id-ID')}</Text>
          </View>
        ))
      ) : (
        tasks.filter(t => t.status !== 'approved').slice(0, 3).map((task: any) => {
          const pillar = PillarColors[task.pillar as keyof typeof PillarColors];
          const status = StatusColors[task.status as keyof typeof StatusColors];
          return (
            <View key={task.id} style={styles.taskCard}>
              <View style={styles.taskHeader}>
                <View style={[styles.pillarBadge, { backgroundColor: pillar.bg }]}>
                  <Text style={[styles.pillarText, { color: pillar.text }]}>{pillar.emoji} {pillar.label}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
                </View>
              </View>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <View style={styles.taskFooter}>
                <Text style={styles.taskMeta}>📅 {new Date(task.deadline).toLocaleDateString('id-ID')}</Text>
                <Text style={[styles.taskMeta, { color: Colors.primary, fontWeight: '700' }]}>+{task.points} pts</Text>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

function TopPerformers({ userId }: { userId: string }) {
  const router = useRouter();
  const { entries } = useLeaderboard('points');
  const top3 = entries.slice(0, 3);
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Top Performers</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/leaderboard')}>
          <Text style={styles.seeAll}>See all ›</Text>
        </TouchableOpacity>
      </View>
      {top3.map((entry, idx) => {
        const isMe = entry.id === userId;
        return (
          <View key={entry.id} style={[styles.leaderRow, isMe && styles.leaderRowHighlight]}>
            <Text style={styles.leaderMedal}>{medals[idx]}</Text>
            <View style={styles.leaderInfo}>
              <Text style={[styles.leaderName, isMe && { color: Colors.primary }]}>
                {entry.name} {isMe ? '(You)' : ''}
              </Text>
              <Text style={styles.leaderDealer}>{entry.dealerName}</Text>
            </View>
            <Text style={styles.leaderPoints}>{entry.points.toLocaleString('id-ID')} pts</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: FontSize.md, color: Colors.accent },
  userName: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.textOnPrimary },
  dealerName: { fontSize: FontSize.sm, color: Colors.textLight, marginTop: 2 },
  avatarCircle: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
  },
  avatarText: { color: Colors.textOnPrimary, fontWeight: '800', fontSize: FontSize.lg },
  pointsCard: {
    backgroundColor: Colors.glass, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginTop: Spacing.lg,
    borderWidth: 1, borderColor: Colors.glassBorder,
  },
  pointsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  pointCol: { alignItems: 'center' },
  pointsLabel: { fontSize: FontSize.xs, color: Colors.textLight, textAlign: 'center' },
  pointsValue: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.textOnPrimary, textAlign: 'center', marginTop: 2 },
  divider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.15)' },

  quickActions: {
    flexDirection: 'row', paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg, gap: Spacing.sm,
  },
  quickAction: { flex: 1, alignItems: 'center' },
  quickIcon: {
    width: 52, height: 52, borderRadius: BorderRadius.lg,
    justifyContent: 'center', alignItems: 'center',
    ...Shadows.sm,
  },
  quickLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: Spacing.xs, fontWeight: '500' },

  statsGrid: {
    flexDirection: 'row', paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg, gap: Spacing.sm,
  },
  statCard: {
    flex: 1, borderRadius: BorderRadius.lg, padding: Spacing.lg,
    alignItems: 'center', ...Shadows.sm,
  },
  statNumber: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },

  section: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xxl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },

  taskCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  pillarBadge: { borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  pillarText: { fontSize: FontSize.xs, fontWeight: '600' },
  statusBadge: { borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  statusText: { fontSize: FontSize.xs, fontWeight: '600' },
  taskTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  taskFooter: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, gap: Spacing.lg },
  taskMeta: { fontSize: FontSize.xs, color: Colors.textSecondary },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', paddingVertical: Spacing.xxl },

  leaderRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  leaderRowHighlight: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  leaderMedal: { fontSize: 22, width: 36, textAlign: 'center' },
  leaderInfo: { flex: 1, marginLeft: Spacing.sm },
  leaderName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  leaderDealer: { fontSize: FontSize.xs, color: Colors.textSecondary },
  leaderPoints: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },

  analyticsCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border,
    ...Shadows.md,
  },
  analyticsTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  analyticsDesc: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
});
