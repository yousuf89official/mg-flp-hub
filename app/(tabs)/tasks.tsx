import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback } from 'react';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabaseReady, useDatabase } from '../../src/contexts/DatabaseContext';
import { useTasks, useTaskChecklist, useTaskActions } from '../../src/hooks/useTasks';
import { useSubmissions, useSubmissionActions } from '../../src/hooks/useSubmissions';
import { Colors, Spacing, FontSize, BorderRadius, Shadows, PillarColors, StatusColors } from '../../src/constants/theme';
import { useHaptics } from '../../src/hooks/useHaptics';
import { useSounds } from '../../src/hooks/useSounds';
import type { TaskRow } from '../../src/database/repositories/taskRepository';

type TaskFilter = 'all' | 'assigned' | 'in_progress' | 'submitted' | 'approved' | 'rejected';

export default function TasksScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [feedbackModal, setFeedbackModal] = useState<{ id: string; action: 'approve' | 'reject' } | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const haptics = useHaptics();
  const sounds = useSounds();

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  const isManager = user.role === 'dealer' || user.role === 'hq';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{isManager ? 'Content Review' : 'My Tasks'}</Text>
        <Text style={styles.subtitle}>
          {isManager ? 'Review FLP content submissions' : 'Your assigned content tasks'}
        </Text>
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {(isManager
          ? [{ key: 'all', label: 'All' }, { key: 'pending', label: 'Pending' }, { key: 'approved', label: 'Approved' }, { key: 'rejected', label: 'Rejected' }]
          : [{ key: 'all', label: 'All' }, { key: 'assigned', label: 'Assigned' }, { key: 'in_progress', label: 'In Progress' }, { key: 'submitted', label: 'Submitted' }]
        ).map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => { setFilter(f.key as TaskFilter); haptics.light(); }}
          >
            <Text style={[styles.filterChipText, filter === f.key && styles.filterChipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {isManager ? (
          <SubmissionList filter={filter} expandedId={expandedId} setExpandedId={setExpandedId} user={user} setFeedbackModal={setFeedbackModal} />
        ) : (
          <TaskList filter={filter} userId={user.id} expandedId={expandedId} setExpandedId={setExpandedId} />
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Feedback Modal */}
      <Modal visible={!!feedbackModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {feedbackModal?.action === 'approve' ? '✅ Approve Content' : '❌ Reject Content'}
            </Text>
            <TextInput
              style={styles.feedbackInput}
              placeholder="Add feedback for the FLP..."
              placeholderTextColor={Colors.textLight}
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => { setFeedbackModal(null); setFeedbackText(''); }}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <SubmitFeedbackBtn
                feedbackModal={feedbackModal}
                feedbackText={feedbackText}
                userId={user.id}
                onDone={() => { setFeedbackModal(null); setFeedbackText(''); }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function SubmitFeedbackBtn({ feedbackModal, feedbackText, userId, onDone }: any) {
  const { approveSubmission, rejectSubmission } = useSubmissionActions();
  const sounds = useSounds();
  const haptics = useHaptics();

  const handleSubmit = async () => {
    if (!feedbackModal) return;
    if (feedbackModal.action === 'approve') {
      await approveSubmission(feedbackModal.id, userId, feedbackText);
      sounds.playSuccess();
      haptics.success();
    } else {
      await rejectSubmission(feedbackModal.id, userId, feedbackText);
      sounds.playError();
      haptics.warning();
    }
    onDone();
  };

  return (
    <TouchableOpacity
      style={[styles.modalBtn, feedbackModal?.action === 'approve' ? styles.approveBtn : styles.rejectBtn]}
      onPress={handleSubmit}
    >
      <Text style={styles.approveBtnText}>
        {feedbackModal?.action === 'approve' ? 'Approve' : 'Reject'}
      </Text>
    </TouchableOpacity>
  );
}

function TaskList({ filter, userId, expandedId, setExpandedId }: { filter: string; userId: string; expandedId: string | null; setExpandedId: (id: string | null) => void }) {
  const { tasks, refresh } = useTasks(userId, filter);
  const { startTask, submitTask } = useTaskActions();
  const haptics = useHaptics();
  const sounds = useSounds();

  return (
    <>
      {tasks.map((task) => {
        const pillar = PillarColors[task.pillar];
        const status = StatusColors[task.status as keyof typeof StatusColors];
        const isExpanded = expandedId === task.id;

        return (
          <TouchableOpacity
            key={task.id}
            style={styles.card}
            onPress={() => { setExpandedId(isExpanded ? null : task.id); haptics.light(); }}
            activeOpacity={0.7}
          >
            <View style={[styles.priorityBar, {
              backgroundColor: task.priority === 'high' ? Colors.error : task.priority === 'medium' ? Colors.warning : Colors.info,
            }]} />
            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <View style={[styles.badge, { backgroundColor: pillar.bg }]}>
                  <Text style={[styles.badgeText, { color: pillar.text }]}>{pillar.emoji} {pillar.label}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.badgeText, { color: status.text }]}>{status.label}</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{task.title}</Text>
              <View style={styles.cardMeta}>
                <Text style={styles.metaText}>📅 Due {new Date(task.deadline!).toLocaleDateString('id-ID')}</Text>
                <Text style={[styles.metaText, { color: Colors.primary, fontWeight: '700' }]}>+{task.points} pts</Text>
              </View>

              {isExpanded && (
                <ExpandedChecklist task={task} onAction={async (action) => {
                  if (action === 'start') { await startTask(task.id); sounds.playTap(); }
                  else { await submitTask(task.id); sounds.playSuccess(); }
                  haptics.medium();
                  refresh();
                }} />
              )}
            </View>
          </TouchableOpacity>
        );
      })}
      {tasks.length === 0 && <Text style={styles.emptyText}>No tasks found</Text>}
    </>
  );
}

function ExpandedChecklist({ task, onAction }: { task: TaskRow; onAction: (action: 'start' | 'submit') => void }) {
  const { items, toggleItem, done, total } = useTaskChecklist(task.id);
  const haptics = useHaptics();

  return (
    <View style={styles.expandedSection}>
      <Text style={styles.expandedDesc}>{task.description}</Text>

      {/* Progress */}
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>{done}/{total} completed</Text>
        <Text style={styles.progressPercent}>{total > 0 ? Math.round((done / total) * 100) : 0}%</Text>
      </View>
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${total > 0 ? (done / total) * 100 : 0}%` }]} />
      </View>

      {/* Checklist */}
      <Text style={styles.checklistTitle}>Checklist</Text>
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.checklistItem}
          onPress={() => { toggleItem(item.id); haptics.light(); }}
          activeOpacity={0.6}
        >
          <Text style={styles.checkbox}>{item.done ? '☑️' : '⬜'}</Text>
          <Text style={[styles.checklistLabel, item.done ? styles.checklistDone : undefined]}>{item.label}</Text>
        </TouchableOpacity>
      ))}

      {task.status !== 'submitted' && task.status !== 'approved' && (
        <TouchableOpacity style={styles.actionButton} onPress={() => onAction(task.status === 'assigned' ? 'start' : 'submit')}>
          <Text style={styles.actionButtonText}>
            {task.status === 'assigned' ? 'Start Task' : 'Submit for Review'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function SubmissionList({ filter, expandedId, setExpandedId, user, setFeedbackModal }: any) {
  const { submissions, refresh } = useSubmissions(undefined, filter === 'all' ? 'all' : filter);

  return (
    <>
      {submissions.map((sub: any) => {
        const status = StatusColors[sub.status as keyof typeof StatusColors] ?? StatusColors.pending;
        const isExpanded = expandedId === sub.id;

        return (
          <TouchableOpacity
            key={sub.id}
            style={styles.card}
            onPress={() => setExpandedId(isExpanded ? null : sub.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.priorityBar, { backgroundColor: status.text }]} />
            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.submitterName}>{sub.flpName}</Text>
                <View style={[styles.badge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.badgeText, { color: status.text }]}>{status.label}</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{sub.title}</Text>
              <Text style={styles.metaText}>
                Submitted {new Date(sub.submittedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </Text>

              {isExpanded && (
                <View style={styles.expandedSection}>
                  <Text style={styles.expandedDesc}>Caption: {sub.caption}</Text>
                  {sub.socialUrl && <Text style={[styles.metaText, { marginTop: Spacing.sm }]}>🔗 {sub.socialUrl}</Text>}
                  {sub.feedback && (
                    <View style={styles.feedbackBox}>
                      <Text style={styles.feedbackLabel}>Feedback:</Text>
                      <Text style={styles.feedbackText}>{sub.feedback}</Text>
                    </View>
                  )}
                  {sub.status === 'approved' && sub.views > 0 && (
                    <View style={styles.metricsRow}>
                      <View style={styles.metric}><Text style={styles.metricValue}>{sub.views?.toLocaleString('id-ID')}</Text><Text style={styles.metricLabel}>Views</Text></View>
                      <View style={styles.metric}><Text style={styles.metricValue}>{sub.engagement?.toLocaleString('id-ID')}</Text><Text style={styles.metricLabel}>Engagement</Text></View>
                      <View style={styles.metric}><Text style={styles.metricValue}>{sub.leads}</Text><Text style={styles.metricLabel}>Leads</Text></View>
                    </View>
                  )}
                  {sub.status === 'pending' && (
                    <View style={styles.reviewActions}>
                      <TouchableOpacity style={[styles.reviewBtn, { backgroundColor: Colors.success }]} onPress={() => setFeedbackModal({ id: sub.id, action: 'approve' })}>
                        <Text style={styles.reviewBtnText}>✅ Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.reviewBtn, { backgroundColor: Colors.errorLight }]} onPress={() => setFeedbackModal({ id: sub.id, action: 'reject' })}>
                        <Text style={[styles.reviewBtnText, { color: Colors.error }]}>❌ Reject</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
      {submissions.length === 0 && <Text style={styles.emptyText}>No submissions found</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: FontSize.xxxl, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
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
  card: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadows.sm,
  },
  priorityBar: { width: 4 },
  cardContent: { flex: 1, padding: Spacing.lg },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  badge: { borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  badgeText: { fontSize: FontSize.xs, fontWeight: '600' },
  submitterName: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary },
  cardTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  cardMeta: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  metaText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  expandedSection: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  expandedDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.md },
  progressText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  progressPercent: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  progressBarBg: { height: 6, backgroundColor: Colors.borderLight, borderRadius: 3, marginTop: Spacing.xs },
  progressBarFill: { height: 6, backgroundColor: Colors.primary, borderRadius: 3 },
  checklistTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.sm },
  checklistItem: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs, paddingVertical: 2 },
  checkbox: { fontSize: 16, marginRight: Spacing.sm },
  checklistLabel: { fontSize: FontSize.sm, color: Colors.text, flex: 1 },
  checklistDone: { textDecorationLine: 'line-through', color: Colors.textLight },
  actionButton: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.lg,
  },
  actionButtonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: '700' },
  feedbackBox: { backgroundColor: Colors.borderLight, borderRadius: BorderRadius.sm, padding: Spacing.md, marginTop: Spacing.md },
  feedbackLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.text },
  feedbackText: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.lg },
  metric: { alignItems: 'center' },
  metricValue: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  metricLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  reviewActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  reviewBtn: { flex: 1, borderRadius: BorderRadius.md, paddingVertical: Spacing.md, alignItems: 'center' },
  reviewBtnText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: '700' },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', paddingVertical: Spacing.xxxl },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xl },
  modalTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.lg },
  feedbackInput: {
    backgroundColor: Colors.borderLight, borderRadius: BorderRadius.md,
    padding: Spacing.lg, fontSize: FontSize.md, color: Colors.text,
    minHeight: 100, textAlignVertical: 'top',
  },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg, paddingBottom: Spacing.xl },
  modalBtn: { flex: 1, borderRadius: BorderRadius.md, paddingVertical: Spacing.md, alignItems: 'center' },
  cancelBtn: { backgroundColor: Colors.borderLight },
  cancelBtnText: { color: Colors.textSecondary, fontWeight: '600', fontSize: FontSize.md },
  approveBtn: { backgroundColor: Colors.success },
  rejectBtn: { backgroundColor: Colors.error },
  approveBtnText: { color: Colors.textOnPrimary, fontWeight: '700', fontSize: FontSize.md },
});
