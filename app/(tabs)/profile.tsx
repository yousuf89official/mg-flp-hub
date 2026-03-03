import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabaseReady, useDatabase } from '../../src/contexts/DatabaseContext';
import { useAchievements } from '../../src/hooks/useAchievements';
import { useNotifications } from '../../src/hooks/useNotifications';
import { useSubmissions } from '../../src/hooks/useSubmissions';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../src/constants/theme';
import { submissionRepository } from '../../src/database/repositories/submissionRepository';
import { useState, useEffect } from 'react';

const roleLabels: Record<string, string> = {
  flp: 'Sales Consultant (FLP)',
  dealer: 'Dealer Manager',
  hq: 'HQ / Regional',
  creator: 'Content Creator',
};

export default function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: () => { logout(); router.replace('/(auth)/login'); },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{roleLabels[user.role]}</Text>
          </View>
          <Text style={styles.dealer}>{user.dealerName}</Text>
          <Text style={styles.region}>{user.region} Region</Text>
        </View>

        {/* Stats (FLP) */}
        {user.role === 'flp' && <FlpStats userId={user.id} points={user.points} rank={user.rank} />}

        {/* Achievements (FLP) */}
        {user.role === 'flp' && <AchievementSection userId={user.id} />}

        {/* Menu */}
        <MenuSection user={user} />

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>MG Content Hub v1.0.0</Text>
        <Text style={styles.powered}>Powered by MarsX</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function FlpStats({ userId, points, rank }: { userId: string; points: number; rank: number }) {
  const db = useDatabase();
  const [stats, setStats] = useState({ total: 0, approved: 0, totalViews: 0, totalEngagement: 0, totalLeads: 0 });

  useEffect(() => {
    submissionRepository.getFlpStats(db, userId).then(s => {
      if (s) setStats(prev => ({ ...prev, ...s }));
    });
  }, [db, userId]);

  return (
    <View style={styles.statsCard}>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{(points ?? 0).toLocaleString('id-ID')}</Text>
        <Text style={styles.statLabel}>Points</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Text style={styles.statValue}>#{rank}</Text>
        <Text style={styles.statLabel}>Rank</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{stats.approved}</Text>
        <Text style={styles.statLabel}>Approved</Text>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{(stats.totalViews ?? 0).toLocaleString('id-ID')}</Text>
        <Text style={styles.statLabel}>Views</Text>
      </View>
    </View>
  );
}

function AchievementSection({ userId }: { userId: string }) {
  const { achievements } = useAchievements(userId);

  if (achievements.length === 0) return null;

  return (
    <View style={styles.achieveSection}>
      <Text style={styles.achieveTitle}>Achievements</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.achieveScroll}>
        {achievements.map((a) => (
          <View key={a.id} style={styles.achieveItem}>
            <Text style={styles.achieveIcon}>{a.icon}</Text>
            <Text style={styles.achieveName} numberOfLines={1}>{a.title}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function MenuSection({ user }: { user: any }) {
  const router = useRouter();
  const { unreadCount } = useNotifications(user.id);
  const { submissions } = useSubmissions(user.role === 'flp' ? user.id : undefined);

  const menuItems = [
    ...(user.role === 'flp' ? [{ icon: '📋', label: 'My Submissions', count: submissions.length, onPress: () => router.push('/submissions') }] : []),
    { icon: '🔔', label: 'Notifications', count: unreadCount, onPress: () => router.push('/notifications') },
    { icon: '📖', label: 'Training & Learning', count: null, onPress: () => router.push('/training') },
    { icon: '📊', label: 'Content Guidelines & SOP', count: null, onPress: () => router.push('/training/sop') },
    ...(user.role === 'hq' ? [{ icon: '📈', label: 'HQ Analytics', count: null, onPress: () => router.push('/analytics') }] : []),
    { icon: '❓', label: 'Help & Support', count: null, onPress: () => {} },
  ];

  return (
    <View style={styles.menuSection}>
      {menuItems.map((item, idx) => (
        <TouchableOpacity key={idx} style={styles.menuItem} activeOpacity={0.6} onPress={item.onPress}>
          <Text style={styles.menuIcon}>{item.icon}</Text>
          <Text style={styles.menuLabel}>{item.label}</Text>
          <View style={styles.menuRight}>
            {item.count !== null && item.count > 0 && (
              <View style={styles.menuBadge}>
                <Text style={styles.menuBadgeText}>{item.count}</Text>
              </View>
            )}
            <Text style={styles.menuArrow}>›</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  profileHeader: {
    alignItems: 'center', backgroundColor: Colors.secondary,
    paddingTop: Spacing.xxl, paddingBottom: Spacing.xxxl,
    borderBottomLeftRadius: BorderRadius.xl, borderBottomRightRadius: BorderRadius.xl,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: Colors.accentGold,
    ...Shadows.glow,
  },
  avatarText: { color: Colors.textOnPrimary, fontWeight: '800', fontSize: FontSize.xxl },
  name: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.textOnPrimary, marginTop: Spacing.md },
  roleBadge: {
    backgroundColor: 'rgba(174,3,14,0.2)', paddingHorizontal: Spacing.md,
    paddingVertical: 3, borderRadius: BorderRadius.full, marginTop: Spacing.xs,
  },
  roleText: { fontSize: FontSize.sm, color: Colors.primaryLight, fontWeight: '600' },
  dealer: { fontSize: FontSize.sm, color: Colors.accent, marginTop: Spacing.sm },
  region: { fontSize: FontSize.xs, color: Colors.textLight },

  statsCard: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    marginHorizontal: Spacing.xl, marginTop: -Spacing.lg,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.md,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.borderLight },

  achieveSection: {
    marginHorizontal: Spacing.xl, marginTop: Spacing.xl,
  },
  achieveTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  achieveScroll: { gap: Spacing.sm },
  achieveItem: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.md, alignItems: 'center', width: 80,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  achieveIcon: { fontSize: 28 },
  achieveName: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: Spacing.xs, textAlign: 'center' },

  menuSection: {
    backgroundColor: Colors.surface, marginHorizontal: Spacing.xl,
    marginTop: Spacing.xl, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
    ...Shadows.sm,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
    borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  menuIcon: { fontSize: 20, marginRight: Spacing.md },
  menuLabel: { flex: 1, fontSize: FontSize.md, color: Colors.text, fontWeight: '500' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  menuBadge: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.full,
    minWidth: 22, height: 22, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  menuBadgeText: { color: Colors.textOnPrimary, fontSize: FontSize.xs, fontWeight: '700' },
  menuArrow: { fontSize: 20, color: Colors.textLight },

  logoutBtn: {
    marginHorizontal: Spacing.xl, marginTop: Spacing.xxl,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.error,
    paddingVertical: Spacing.md, alignItems: 'center',
  },
  logoutText: { color: Colors.error, fontSize: FontSize.md, fontWeight: '600' },
  version: { textAlign: 'center', color: Colors.textLight, fontSize: FontSize.xs, marginTop: Spacing.xxl },
  powered: { textAlign: 'center', color: Colors.textLight, fontSize: FontSize.xs, marginTop: Spacing.xs },
});
