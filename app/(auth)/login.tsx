import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { useAuth, User, UserRole } from '../../src/contexts/AuthContext';
import { useDatabaseSafe, useDatabaseReady } from '../../src/contexts/DatabaseContext';
import { userRepository, UserRow } from '../../src/database/repositories/userRepository';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../src/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const roleLabels: Record<UserRole, { label: string; icon: string }> = {
  flp: { label: 'Sales', icon: '🎬' },
  dealer: { label: 'Dealer', icon: '🏢' },
  hq: { label: 'HQ', icon: '📊' },
  creator: { label: 'Creator', icon: '🎨' },
};

export default function LoginScreen() {
  const { login, loginDirect } = useAuth();
  const dbReady = useDatabaseReady();
  const router = useRouter();
  const [allUsers, setAllUsers] = useState<UserRow[]>([]);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const db = useDatabaseSafe();

  useEffect(() => {
    if (!dbReady || !db) return;
    userRepository.getAll(db).then(setAllUsers).catch(e => console.error('Failed to load users:', e));
  }, [dbReady, db]);

  const handleEmailLogin = async () => {
    if (!email.trim()) { setError('Please enter your email'); return; }
    if (!db) { setError('Database not ready. Please wait.'); return; }
    setError('');
    setLoading(true);
    try {
      const success = await login(email, db);
      if (success) {
        router.replace('/(tabs)');
      } else {
        setError('Email not found. Try one of the quick-login options below.');
      }
    } catch (e) {
      setError('Login failed. Please try again.');
    }
    setLoading(false);
  };

  const handleQuickLogin = async (user: UserRow) => {
    loginDirect({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      dealerName: user.dealerName,
      region: user.region,
      avatarUrl: user.avatarUrl,
      points: user.points,
      rank: user.rank,
    });
    router.replace('/(tabs)');
  };

  const flpUsers = allUsers.filter(u => u.role === 'flp').slice(0, 4);
  const managerUsers = allUsers.filter(u => u.role === 'dealer' || u.role === 'hq');
  const creatorUsers = allUsers.filter(u => u.role === 'creator');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Logo & Header */}
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>MG</Text>
          </View>
          <Text style={styles.title}>Content Hub</Text>
          <Text style={styles.subtitle}>Frontline Content Management System</Text>
        </View>

        {/* Email Login */}
        <View style={styles.loginCard}>
          <Text style={styles.loginLabel}>Login with email</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.emailInput}
              placeholder="Enter your email..."
              placeholderTextColor={Colors.textLight}
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="go"
              onSubmitEditing={handleEmailLogin}
            />
            <TouchableOpacity
              style={[styles.loginBtn, loading && { opacity: 0.6 }]}
              onPress={handleEmailLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.loginBtnText}>Login</Text>
              )}
            </TouchableOpacity>
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        {/* Quick Login */}
        <View style={styles.quickSection}>
          <Text style={styles.quickTitle}>Quick Login (Demo)</Text>

          {/* FLP Sales */}
          <Text style={styles.groupLabel}>🎬 Sales Consultants (FLP)</Text>
          <View style={styles.chipGrid}>
            {flpUsers.map((u) => (
              <TouchableOpacity
                key={u.id}
                style={styles.userChip}
                onPress={() => handleQuickLogin(u)}
                activeOpacity={0.7}
              >
                <View style={styles.chipAvatar}>
                  <Text style={styles.chipAvatarText}>
                    {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </Text>
                </View>
                <View style={styles.chipInfo}>
                  <Text style={styles.chipName}>{u.name}</Text>
                  <Text style={styles.chipEmail}>{u.email}</Text>
                </View>
                <Text style={styles.chipArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Managers */}
          <Text style={styles.groupLabel}>🏢 Managers & HQ</Text>
          <View style={styles.chipGrid}>
            {managerUsers.map((u) => (
              <TouchableOpacity
                key={u.id}
                style={[styles.userChip, styles.managerChip]}
                onPress={() => handleQuickLogin(u)}
                activeOpacity={0.7}
              >
                <View style={[styles.chipAvatar, { backgroundColor: u.role === 'hq' ? '#2563EB' : '#7C3AED' }]}>
                  <Text style={styles.chipAvatarText}>
                    {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </Text>
                </View>
                <View style={styles.chipInfo}>
                  <Text style={styles.chipName}>{u.name}</Text>
                  <Text style={styles.chipEmail}>{u.email}</Text>
                  <View style={[styles.roleBadge, { backgroundColor: u.role === 'hq' ? '#DBEAFE' : '#F5F3FF' }]}>
                    <Text style={[styles.roleText, { color: u.role === 'hq' ? '#2563EB' : '#7C3AED' }]}>
                      {roleLabels[u.role].label}
                    </Text>
                  </View>
                </View>
                <Text style={styles.chipArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.footer}>Powered by MarsX</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.secondary,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 30,
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }],
    marginBottom: 20,
    ...Shadows.glow,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.textOnPrimary,
    letterSpacing: 2,
    transform: [{ rotate: '-45deg' }],
  },
  title: {
    fontSize: FontSize.hero,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.accent,
    marginTop: Spacing.xs,
  },
  loginCard: {
    marginHorizontal: Spacing.xl,
    backgroundColor: Colors.glass,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  loginLabel: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  emailInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textOnPrimary,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  loginBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  loginBtnText: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
    fontSize: FontSize.md,
  },
  errorText: {
    color: '#F87171',
    fontSize: FontSize.sm,
    marginTop: Spacing.sm,
  },
  quickSection: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
  },
  quickTitle: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: Spacing.lg,
  },
  groupLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.accent,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  chipGrid: {
    gap: Spacing.sm,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  managerChip: {
    borderColor: 'rgba(124,58,237,0.2)',
  },
  chipAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipAvatarText: {
    color: Colors.textOnPrimary,
    fontWeight: '800',
    fontSize: FontSize.sm,
  },
  chipInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  chipName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  chipEmail: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginTop: 1,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 1,
    borderRadius: BorderRadius.sm,
    marginTop: 3,
  },
  roleText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  chipArrow: {
    fontSize: 22,
    color: Colors.textLight,
    fontWeight: '300',
  },
  footer: {
    textAlign: 'center',
    color: Colors.textLight,
    fontSize: FontSize.xs,
    marginTop: Spacing.xxxl,
  },
});
