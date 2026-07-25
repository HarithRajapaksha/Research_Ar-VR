import { DarkTheme, DefaultTheme, ThemeProvider, Tabs } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppContextProvider } from '../context/AppContext';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <AppContextProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#c5a880', // Active Gold
            tabBarInactiveTintColor: 'rgba(197, 168, 128, 0.45)', // Inactive Gold Muted
            tabBarStyle: {
              backgroundColor: '#122b27', // Luxury Deep Teal
              borderTopColor: '#c5a880', // Gold Top Border
              borderTopWidth: 1.5,
              height: 60,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarLabelStyle: {
              fontSize: 9,
              fontWeight: '600',
              letterSpacing: 1.2,
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'BOUTIQUE',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "home" : "home-outline"} size={18} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="explore"
            options={{
              title: 'WISHLIST',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "heart" : "heart-outline"} size={18} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="cart"
            options={{
              title: 'BAG',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "bag-handle" : "bag-handle-outline"} size={18} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'ACCOUNT',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "person" : "person-outline"} size={18} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="product/[id]"
            options={{
              href: null, // Hides this dynamic route from the tab bar entirely
            }}
          />
        </Tabs>
      </ThemeProvider>
    </AppContextProvider>
  );
}
