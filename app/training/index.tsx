import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabase, useDatabaseReady } from '../../src/contexts/DatabaseContext';
import { trainingRepository, TrainingModuleWithProgress } from '../../src/database/repositories/trainingRepository';
import { useSounds } from '../../src/hooks/useSounds';
import { useHaptics } from '../../src/hooks/useHaptics';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../src/constants/theme';
import { checkTrainingAchievements } from '../../src/services/achievementService';

const categoryIcons: Record<string, string> = {
  onboarding: '🚀',
  skills: '💡',
  brand: '🎨',
};

export default function TrainingScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const db = useDatabase();
  const router = useRouter();
  const sounds = useSounds();
  const haptics = useHaptics();

  const [modules, setModules] = useState<TrainingModuleWithProgress[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!dbReady || !user || !db) return;
    loadModules();
  }, [dbReady, user]);

  const loadModules = async () => {
    if (!db || !user) return;
    setLoading(true);
    const data = await trainingRepository.getModulesWithProgress(db, user.id);
    setModules(data);
    setLoading(false);
  };

  const completeModule = async (moduleId: string) => {
    if (!db || !user) return;
    await trainingRepository.completeModule(db, user.id, moduleId);
    sounds.playSuccess();
    haptics.success();
    // Check if all modules completed → MG Ambassador achievement
    const earned = await checkTrainingAchievements(db, user.id).catch(() => []);
    if (earned.length > 0) {
      Alert.alert(`${earned[0].icon} Achievement Unlocked!`, `${earned[0].title} — ${earned[0].description}`);
    } else {
      Alert.alert('Module Completed!', 'Great job finishing this training module.');
    }
    loadModules();
  };

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  const completedCount = modules.filter(m => m.completed).length;
  const totalCount = modules.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Training & Learning</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Your Progress</Text>
          <View style={styles.progressRow}>
            <Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text>
            <Text style={styles.progressCount}>{completedCount}/{totalCount} modules completed</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>

        {/* Modules */}
        {loading && <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 40 }} />}

        {!loading && modules.map((mod) => {
          const isExpanded = expandedId === mod.id;
          return (
            <TouchableOpacity
              key={mod.id}
              style={[styles.moduleCard, mod.completed && styles.moduleCompleted]}
              onPress={() => setExpandedId(isExpanded ? null : mod.id)}
              activeOpacity={0.7}
            >
              <View style={styles.moduleHeader}>
                <Text style={styles.moduleIcon}>{categoryIcons[mod.category] ?? '📚'}</Text>
                <View style={styles.moduleInfo}>
                  <Text style={styles.moduleTitle}>{mod.title}</Text>
                  <Text style={styles.moduleDesc}>{mod.description}</Text>
                  <View style={styles.moduleMeta}>
                    <Text style={styles.metaText}>⏱ {mod.duration} min</Text>
                    {mod.completed ? (
                      <Text style={[styles.metaText, { color: Colors.success, fontWeight: '700' }]}>✅ Completed</Text>
                    ) : (
                      <Text style={[styles.metaText, { color: Colors.warning }]}>Pending</Text>
                    )}
                  </View>
                </View>
              </View>

              {isExpanded && (
                <View style={styles.moduleExpanded}>
                  <Text style={styles.moduleContent}>{mod.content}</Text>
                  {!mod.completed && (
                    <TouchableOpacity style={styles.completeBtn} onPress={() => completeModule(mod.id)}>
                      <Text style={styles.completeBtnText}>Mark as Completed</Text>
                    </TouchableOpacity>
                  )}
                  {mod.completed && mod.completedAt && (
                    <Text style={styles.completedAt}>
                      Completed on {new Date(mod.completedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* SOP Link */}
        <TouchableOpacity style={styles.sopCard} onPress={() => router.push('/training/sop')} activeOpacity={0.7}>
          <Text style={{ fontSize: 28 }}>📋</Text>
          <View style={{ flex: 1, marginLeft: Spacing.md }}>
            <Text style={styles.sopTitle}>Content Guidelines & SOP</Text>
            <Text style={styles.sopDesc}>Do's, Don'ts, brand voice, and format guidelines</Text>
          </View>
          <Text style={{ fontSize: 20, color: Colors.textLight }}>›</Text>
        </TouchableOpacity>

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

  progressCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.xl,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  progressTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.sm },
  progressPercent: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.primary },
  progressCount: { fontSize: FontSize.sm, color: Colors.textSecondary },
  progressBarBg: { height: 8, backgroundColor: Colors.borderLight, borderRadius: 4, marginTop: Spacing.sm },
  progressBarFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },

  moduleCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  moduleCompleted: { borderColor: Colors.success, backgroundColor: '#F0FDF4' },
  moduleHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  moduleIcon: { fontSize: 28, marginRight: Spacing.md },
  moduleInfo: { flex: 1 },
  moduleTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  moduleDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  moduleMeta: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.sm },
  metaText: { fontSize: FontSize.xs, color: Colors.textLight },
  moduleExpanded: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  moduleContent: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 22 },
  completeBtn: {
    backgroundColor: Colors.success, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.lg,
  },
  completeBtnText: { color: Colors.textOnPrimary, fontWeight: '700', fontSize: FontSize.md },
  completedAt: { fontSize: FontSize.xs, color: Colors.success, marginTop: Spacing.md, fontStyle: 'italic' },

  sopCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginTop: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  sopTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  sopDesc: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
});
