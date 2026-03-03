import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAuth } from '../src/contexts/AuthContext';
import { useDatabaseReady } from '../src/contexts/DatabaseContext';
import { useSubmissionActions } from '../src/hooks/useSubmissions';
import { useSounds } from '../src/hooks/useSounds';
import { useHaptics } from '../src/hooks/useHaptics';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../src/constants/theme';

export default function CreateContentScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();
  const { createSubmission } = useSubmissionActions();
  const sounds = useSounds();
  const haptics = useHaptics();

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user || !dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  const canSubmit = title.trim().length > 0 && caption.trim().length > 0;

  const handleSubmit = async () => {
    if (!canSubmit) {
      Alert.alert('Missing Fields', 'Please fill in the title and caption.');
      return;
    }
    setSubmitting(true);
    try {
      await createSubmission({
        flpId: user.id,
        flpName: user.name,
        title: title.trim(),
        caption: caption.trim(),
        socialUrl: socialUrl.trim() || undefined,
      });
      sounds.playSuccess();
      haptics.success();
      Alert.alert('Submitted!', 'Your content has been submitted for review.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to submit. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Content</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text style={styles.label}>Content Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. MG ZS Trendjack — Weekend Vibes"
          placeholderTextColor={Colors.textLight}
          value={title}
          onChangeText={setTitle}
        />

        {/* Caption */}
        <Text style={styles.label}>Caption *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Write your social media caption in Bahasa Indonesia..."
          placeholderTextColor={Colors.textLight}
          value={caption}
          onChangeText={setCaption}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{caption.length} characters</Text>

        {/* Social URL */}
        <Text style={styles.label}>Social Media URL (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="https://tiktok.com/@your_post or IG link"
          placeholderTextColor={Colors.textLight}
          value={socialUrl}
          onChangeText={setSocialUrl}
          keyboardType="url"
          autoCapitalize="none"
        />
        <Text style={styles.hint}>Add the link after you've posted the content on social media</Text>

        {/* Preview */}
        <View style={styles.previewCard}>
          <Text style={styles.previewTitle}>Preview</Text>
          <Text style={styles.previewField}>{title || 'Content title...'}</Text>
          <Text style={styles.previewCaption}>{caption || 'Your caption here...'}</Text>
          {socialUrl ? <Text style={styles.previewUrl}>🔗 {socialUrl}</Text> : null}
          <View style={styles.previewMeta}>
            <Text style={styles.previewMetaText}>By {user.name}</Text>
            <Text style={styles.previewMetaText}>Status: Pending Review</Text>
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting || !canSubmit}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.submitBtnText}>Submit for Review</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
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
  closeBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  closeBtnText: { fontSize: 20, color: Colors.textSecondary },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },

  form: { flex: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs, marginTop: Spacing.lg },
  input: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    fontSize: FontSize.md, color: Colors.text,
    borderWidth: 1, borderColor: Colors.border,
  },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  charCount: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: Spacing.xs, textAlign: 'right' },
  hint: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: Spacing.xs },

  previewCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginTop: Spacing.xxl,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  previewTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textSecondary, marginBottom: Spacing.sm },
  previewField: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  previewCaption: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm, lineHeight: 20 },
  previewUrl: { fontSize: FontSize.xs, color: Colors.info, marginTop: Spacing.sm },
  previewMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.md, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  previewMetaText: { fontSize: FontSize.xs, color: Colors.textLight },

  submitBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg, alignItems: 'center', marginTop: Spacing.xxl,
    ...Shadows.md,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: Colors.textOnPrimary, fontSize: FontSize.lg, fontWeight: '700' },
});
