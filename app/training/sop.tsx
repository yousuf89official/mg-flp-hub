import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../src/constants/theme';

const dosAndDonts = {
  dos: [
    'Show your face on camera — build personal connection',
    'Use trending audio and formats for maximum reach',
    'Keep hook under 3 seconds — grab attention fast',
    'Include clear CTA with dealer location',
    'Film in well-lit environments with clean backgrounds',
    'Write captions in Bahasa Indonesia, conversational tone',
    'Get customer consent before filming testimonials',
    'Tag @mgmotorid and use branded hashtags',
    'Reply to every comment within 2 hours',
    'Use official MG product names (MG ZS, MG 4, MG HS, MG VS)',
  ],
  donts: [
    'No competitor logos or brands visible in frame',
    'Avoid clickbait without context or value',
    'Do not use copyrighted music — use trending/royalty-free',
    'Never share unapproved pricing or promotions',
    'Avoid negative comparisons with competitors',
    'Do not film customer personal information (plates, IDs)',
    'Never post without manager approval',
    'Avoid shaky or poorly lit footage',
    'Do not hard-sell or use aggressive sales tactics',
    'Never use fake testimonials or misleading claims',
  ],
};

const contentFormats = [
  { format: 'Trendjacking', description: 'Use trending moment → FLP Presence → Context → CTA. Keep under 30s.', icon: '🎬' },
  { format: 'Conversational', description: 'Natural dialogue about MG models. Ask questions, highlight features.', icon: '💬' },
  { format: 'Tips & Tricks', description: 'Educational how-to content. Show wrong way first, then correct.', icon: '💡' },
  { format: 'Customer Testimonial', description: 'Real customer experience. Keep authentic and unscripted.', icon: '🌟' },
  { format: 'Behind-the-Scenes', description: 'Day-in-the-life at the dealership. Show real team moments.', icon: '📸' },
  { format: 'Product Showcase', description: 'Feature walkthrough or comparison. Clean and informative.', icon: '🚗' },
];

export default function SOPScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Guidelines & SOP</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Brand Voice */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MG Motor Brand Voice</Text>
          <View style={styles.card}>
            <Text style={styles.cardText}>
              <Text style={{ fontWeight: '700' }}>Premium yet approachable</Text> — We speak with confidence but never arrogance.{'\n\n'}
              <Text style={{ fontWeight: '700' }}>Innovative yet reliable</Text> — We highlight technology while building trust.{'\n\n'}
              <Text style={{ fontWeight: '700' }}>Local & relatable</Text> — Content should feel Indonesian, not translated.
            </Text>
          </View>
        </View>

        {/* Do's */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✅ Content Do's</Text>
          {dosAndDonts.dos.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <View style={[styles.bullet, { backgroundColor: Colors.success }]} />
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Don'ts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>❌ Content Don'ts</Text>
          {dosAndDonts.donts.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <View style={[styles.bullet, { backgroundColor: Colors.error }]} />
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Content Formats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 Content Formats</Text>
          {contentFormats.map((f, i) => (
            <View key={i} style={styles.formatCard}>
              <Text style={styles.formatIcon}>{f.icon}</Text>
              <View style={styles.formatInfo}>
                <Text style={styles.formatTitle}>{f.format}</Text>
                <Text style={styles.formatDesc}>{f.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Content Pillars */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏛 Three Content Pillars</Text>
          <View style={[styles.pillarCard, { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' }]}>
            <Text style={styles.pillarTitle}>🤝 One Connection</Text>
            <Text style={styles.pillarDesc}>Build personal connection between FLP and audience. Show the human side of your dealership.</Text>
          </View>
          <View style={[styles.pillarCard, { backgroundColor: '#F5F3FF', borderColor: '#8B5CF6' }]}>
            <Text style={styles.pillarTitle}>🎯 One Purpose</Text>
            <Text style={styles.pillarDesc}>Educate customers about MG products. Help them make informed decisions with comparison and feature content.</Text>
          </View>
          <View style={[styles.pillarCard, { backgroundColor: '#ECFDF5', borderColor: '#10B981' }]}>
            <Text style={styles.pillarTitle}>🌍 One Culture</Text>
            <Text style={styles.pillarDesc}>Share the MG lifestyle and community. Customer stories, EV tips, events, and brand culture.</Text>
          </View>
        </View>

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

  section: { marginBottom: Spacing.xxl },
  sectionTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  cardText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 22 },

  listItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 6, marginRight: Spacing.sm },
  listText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },

  formatCard: {
    flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  formatIcon: { fontSize: 28, marginRight: Spacing.md },
  formatInfo: { flex: 1 },
  formatTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text },
  formatDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },

  pillarCard: {
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.sm, borderLeftWidth: 4,
  },
  pillarTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  pillarDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.xs, lineHeight: 20 },
});
