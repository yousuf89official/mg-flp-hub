import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabaseReady } from '../../src/contexts/DatabaseContext';
import { useContentTemplates } from '../../src/hooks/useContentTemplates';
import { Colors, Spacing, FontSize, BorderRadius, Shadows, PillarColors, FunnelColors } from '../../src/constants/theme';
import type { ContentTemplateRow } from '../../src/database/repositories/contentRepository';

type PillarFilter = 'all' | 'connection' | 'purpose' | 'culture';
type FunnelFilter = 'all' | 'awareness' | 'consideration' | 'purchase';

export default function ContentScreen() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>('all');
  const [funnelFilter, setFunnelFilter] = useState<FunnelFilter>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<ContentTemplateRow | null>(null);

  const { templates, loading } = useContentTemplates(
    pillarFilter !== 'all' ? pillarFilter : undefined,
    funnelFilter !== 'all' ? funnelFilter : undefined,
    search || undefined,
  );

  const pillarFilters: { key: PillarFilter; label: string }[] = [
    { key: 'all', label: 'All Pillars' },
    { key: 'connection', label: '🤝 Connection' },
    { key: 'purpose', label: '🎯 Purpose' },
    { key: 'culture', label: '🌍 Culture' },
  ];

  const funnelFilters: { key: FunnelFilter; label: string }[] = [
    { key: 'all', label: 'All Stages' },
    { key: 'awareness', label: 'Awareness' },
    { key: 'consideration', label: 'Consideration' },
    { key: 'purchase', label: 'Purchase' },
  ];

  if (!dbReady) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Content Bank</Text>
        <Text style={styles.subtitle}>{templates.length} templates available</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍  Search templates..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Pillar Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {pillarFilters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, pillarFilter === f.key && styles.filterChipActive]}
            onPress={() => setPillarFilter(f.key)}
          >
            <Text style={[styles.filterChipText, pillarFilter === f.key && styles.filterChipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Funnel Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {funnelFilters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, funnelFilter === f.key && styles.filterChipActive]}
            onPress={() => setFunnelFilter(f.key)}
          >
            <Text style={[styles.filterChipText, funnelFilter === f.key && styles.filterChipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Template List */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {loading && <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 40 }} />}

        {!loading && templates.map((template) => {
          const pillar = PillarColors[template.pillar];
          const funnel = FunnelColors[template.funnelStage];
          const isExpanded = selectedTemplate?.id === template.id;
          const doList: string[] = (() => { try { return JSON.parse(template.doList); } catch { return []; } })();
          const dontList: string[] = (() => { try { return JSON.parse(template.dontList); } catch { return []; } })();

          return (
            <TouchableOpacity
              key={template.id}
              style={[styles.templateCard, isExpanded && styles.templateCardExpanded]}
              onPress={() => setSelectedTemplate(isExpanded ? null : template)}
              activeOpacity={0.7}
            >
              <View style={styles.templateHeader}>
                <Text style={styles.templateThumb}>{template.thumbnail}</Text>
                <View style={styles.templateInfo}>
                  <Text style={styles.templateTitle}>{template.title}</Text>
                  <View style={styles.tagRow}>
                    <View style={[styles.tag, { backgroundColor: pillar.bg }]}>
                      <Text style={[styles.tagText, { color: pillar.text }]}>{pillar.label}</Text>
                    </View>
                    <View style={[styles.tag, { backgroundColor: funnel.bg }]}>
                      <Text style={[styles.tagText, { color: funnel.text }]}>{funnel.label}</Text>
                    </View>
                    <View style={[styles.tag, { backgroundColor: Colors.borderLight }]}>
                      <Text style={[styles.tagText, { color: Colors.textSecondary }]}>{template.format}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {isExpanded && (
                <View style={styles.templateExpanded}>
                  <Text style={styles.templateDescription}>{template.description}</Text>
                  {template.campaign && <Text style={styles.templateCampaign}>Campaign: {template.campaign}</Text>}

                  {doList.length > 0 && (
                    <View style={styles.guideSection}>
                      <Text style={styles.guideTitle}>✅ Do's</Text>
                      {doList.map((item, i) => (
                        <Text key={i} style={styles.guideItem}>• {item}</Text>
                      ))}
                    </View>
                  )}

                  {dontList.length > 0 && (
                    <View style={styles.guideSection}>
                      <Text style={[styles.guideTitle, { color: Colors.error }]}>❌ Don'ts</Text>
                      {dontList.map((item, i) => (
                        <Text key={i} style={styles.guideItem}>• {item}</Text>
                      ))}
                    </View>
                  )}

                  <TouchableOpacity style={styles.useButton} onPress={() => router.push('/create-content')}>
                    <Text style={styles.useButtonText}>Use This Template</Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {!loading && templates.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>No templates match your filters</Text>
          </View>
        )}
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
  searchContainer: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md },
  searchInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    fontSize: FontSize.md, color: Colors.text,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  filterRow: { maxHeight: 44, marginBottom: Spacing.sm },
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
  templateCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  templateCardExpanded: { borderColor: Colors.primary },
  templateHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  templateThumb: {
    fontSize: 36, width: 52, height: 52, textAlign: 'center', lineHeight: 52,
    backgroundColor: Colors.borderLight, borderRadius: BorderRadius.md, overflow: 'hidden',
  },
  templateInfo: { flex: 1, marginLeft: Spacing.md },
  templateTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginTop: Spacing.sm },
  tag: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  tagText: { fontSize: FontSize.xs, fontWeight: '600' },
  templateExpanded: {
    marginTop: Spacing.md, paddingTop: Spacing.md,
    borderTopWidth: 1, borderTopColor: Colors.borderLight,
  },
  templateDescription: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  templateCampaign: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: Spacing.sm },
  guideSection: { marginTop: Spacing.md },
  guideTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.success, marginBottom: Spacing.xs },
  guideItem: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, marginLeft: Spacing.sm },
  useButton: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.lg,
  },
  useButtonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary },
});
