import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GravesScreen } from './src/screens/GravesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { OrdersScreen } from './src/screens/OrdersScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ProviderJobsScreen } from './src/screens/ProviderJobsScreen';
import { colors } from './src/theme';

const Tabs = createBottomTabNavigator();

export default function App() {
  const [role] = useState<'seeker' | 'provider'>('seeker');

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tabs.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: colors.background },
            headerTitleStyle: { color: colors.ink },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.muted,
            tabBarStyle: { borderTopColor: colors.line },
            tabBarIcon: ({ color, size }) => {
              const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
                Ana: 'home-outline',
                Talepler: 'receipt-outline',
                Mezarlar: 'leaf-outline',
                Isler: 'briefcase-outline',
                Profil: 'person-outline',
              };
              return <Ionicons name={icons[route.name] ?? 'ellipse-outline'} color={color} size={size} />;
            },
          })}
        >
          {role === 'provider' ? (
            <Tabs.Screen name="Isler" component={ProviderJobsScreen} options={{ title: 'İşler' }} />
          ) : (
            <>
              <Tabs.Screen name="Ana" component={HomeScreen} options={{ title: 'Ana Sayfa' }} />
              <Tabs.Screen name="Talepler" component={OrdersScreen} />
              <Tabs.Screen name="Mezarlar" component={GravesScreen} />
            </>
          )}
          <Tabs.Screen name="Profil" component={ProfileScreen} />
        </Tabs.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
