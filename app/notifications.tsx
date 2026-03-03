import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import { useDatabaseReady } from '../src/contexts/DatabaseContext';
import { useNotifications } from '../src/hooks/useNotifications';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../src/constants/theme';

const typeIcons: Record<string, string> = {
  task_assigned: '📋',
  submission_approved: '✅',
  submission_rejected: '❌',
  submission_pending: '⏳',
  achievement: '🏆',
};

export default function NotificationsScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications(user?.id);

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {loading && <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 40 }} />}

        {!loading && notifications.map((n) => (
          <TouchableOpacity
            key={n.id}
            style={[styles.notifItem, !n.read && styles.notifUnread]}
            onPress={() => markRead(n.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.notifIcon}>{typeIcons[n.type] ?? '📌'}</Text>
            <View style={styles.notifContent}>
              <Text style={[styles.notifTitle, !n.read && { fontWeight: '700' }]}>{n.title}</Text>
              {n.body && <Text style={styles.notifBody}>{n.body}</Text>}
              <Text style={styles.notifTime}>{new Date(n.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            {!n.read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        ))}

        {!loading && notifications.length === 0 && (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>🔔</Text>
            <Text style={styles.emptyText}>No notifications yet</Text>
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  backBtn: { paddingVertical: Spacing.xs },
  backText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: '600' },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  markAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },

  list: { flex: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md },
  notifItem: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  notifUnread: { backgroundColor: Colors.primarySoft, borderColor: Colors.primary },
  notifIcon: { fontSize: 24, marginRight: Spacing.md },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: FontSize.md, fontWeight: '500', color: Colors.text },
  notifBody: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2, lineHeight: 18 },
  notifTime: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: Spacing.xs },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 6 },

  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: Spacing.md },
});
