import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import { useDatabaseReady } from '../src/contexts/DatabaseContext';
import { useSubmissions } from '../src/hooks/useSubmissions';
import { Colors, Spacing, FontSize, BorderRadius, Shadows, StatusColors } from '../src/constants/theme';

export default function SubmissionsScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();
  const { submissions, loading } = useSubmissions(user?.id);

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Submissions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {loading && <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 40 }} />}

        {!loading && submissions.map((sub) => {
          const status = StatusColors[sub.status as keyof typeof StatusColors] ?? StatusColors.pending;
          return (
            <View key={sub.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle} numberOfLines={1}>{sub.title}</Text>
                <View style={[styles.badge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.badgeText, { color: status.text }]}>{status.label}</Text>
                </View>
              </View>
              <Text style={styles.caption} numberOfLines={2}>{sub.caption}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.date}>{new Date(sub.submittedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                {sub.status === 'approved' && sub.views > 0 && (
                  <Text style={styles.stats}>👁 {sub.views?.toLocaleString('id-ID')} · ❤️ {sub.engagement?.toLocaleString('id-ID')}</Text>
                )}
              </View>
              {sub.feedback && (
                <View style={styles.feedbackBox}>
                  <Text style={styles.feedbackLabel}>Feedback:</Text>
                  <Text style={styles.feedbackText}>{sub.feedback}</Text>
                </View>
              )}
            </View>
          );
        })}

        {!loading && submissions.length === 0 && (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>📝</Text>
            <Text style={styles.emptyText}>No submissions yet. Start creating content!</Text>
            <TouchableOpacity style={styles.createBtn} onPress={() => router.push('/create-content')}>
              <Text style={styles.createBtnText}>Create Content</Text>
            </TouchableOpacity>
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
    borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.surface,
  },
  backText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: '600' },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },

  list: { flex: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  cardTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, flex: 1, marginRight: Spacing.sm },
  badge: { borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  badgeText: { fontSize: FontSize.xs, fontWeight: '600' },
  caption: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 18 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
  date: { fontSize: FontSize.xs, color: Colors.textLight },
  stats: { fontSize: FontSize.xs, color: Colors.textSecondary },
  feedbackBox: {
    backgroundColor: Colors.borderLight, borderRadius: BorderRadius.sm,
    padding: Spacing.md, marginTop: Spacing.sm,
  },
  feedbackLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.text },
  feedbackText: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },

  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: Spacing.md, textAlign: 'center' },
  createBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.md, marginTop: Spacing.lg,
  },
  createBtnText: { color: Colors.textOnPrimary, fontWeight: '700', fontSize: FontSize.md },
});
