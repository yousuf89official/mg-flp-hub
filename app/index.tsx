import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import { useDatabaseReady } from '../src/contexts/DatabaseContext';
import { Colors } from '../src/constants/theme';

export default function Index() {
  const { isAuthenticated } = useAuth();
  const dbReady = useDatabaseReady();

  if (!dbReady) {
    return (
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>MG</Text>
        </View>
        <Text style={styles.title}>Content Hub</Text>
        <ActivityIndicator color={Colors.primary} size="small" style={{ marginTop: 20 }} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }],
  },
  logoText: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.textOnPrimary,
    letterSpacing: 2,
    transform: [{ rotate: '-45deg' }],
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textOnPrimary,
    marginTop: 16,
    letterSpacing: 1,
  },
});
