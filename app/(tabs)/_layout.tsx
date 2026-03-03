import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows, Spacing, BorderRadius } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDatabaseReady, useDatabase } from '../../src/contexts/DatabaseContext';
import { useNotifications } from '../../src/hooks/useNotifications';

function NotificationBadge() {
  const { user } = useAuth();
  const dbReady = useDatabaseReady();
  if (!dbReady || !user) return null;
  return <NotificationBadgeInner userId={user.id} />;
}

function NotificationBadgeInner({ userId }: { userId: string }) {
  const { unreadCount } = useNotifications(userId);
  if (unreadCount === 0) return null;
  return (
    <View style={badgeStyles.container}>
      <Text style={badgeStyles.text}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  text: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
});

export default function TabsLayout() {
  const { user } = useAuth();
  const role = user?.role ?? 'flp';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.borderLight,
          borderTopWidth: 1,
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
          ...Shadows.sm,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={focused ? tabIconStyles.active : undefined}>
              <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="content"
        options={{
          title: 'Content',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? tabIconStyles.active : undefined}>
              <Ionicons name={focused ? 'library' : 'library-outline'} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: role === 'dealer' || role === 'hq' ? 'Review' : 'Tasks',
          tabBarIcon: ({ color, focused }) => (
            <View>
              <View style={focused ? tabIconStyles.active : undefined}>
                <Ionicons name={focused ? 'clipboard' : 'clipboard-outline'} size={22} color={color} />
              </View>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Scoreboard',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? tabIconStyles.active : undefined}>
              <Ionicons name={focused ? 'trophy' : 'trophy-outline'} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View>
              <View style={focused ? tabIconStyles.active : undefined}>
                <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />
              </View>
              <NotificationBadge />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const tabIconStyles = StyleSheet.create({
  active: {
    backgroundColor: Colors.primarySoft,
    borderRadius: BorderRadius.full,
    padding: 6,
    marginBottom: -4,
  },
});
