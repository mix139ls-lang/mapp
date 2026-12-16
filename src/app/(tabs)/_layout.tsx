import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
// Импортируйте стили и конфиг (проверьте правильный путь, например '@/app/styles' или '../styles')
import { styles, tabBarConfig } from '../styles';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F0F9FF' }} edges={['top']}>
      <Tabs
        screenOptions={{
          // 🔥 Используем вынесенные цвета
          tabBarActiveTintColor: tabBarConfig.activeTintColor,
          tabBarInactiveTintColor: tabBarConfig.inactiveTintColor,
          
          headerShown: false,
          
          // 🔥 Объединяем базовый стиль из styles.ts с динамическим отступом
          tabBarStyle: [
            styles.tabBar,
            {
              paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
            }
          ],
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Информация',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="points"
          options={{
            title: 'Что посмотреть',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
            ),
          }}
        />


        <Tabs.Screen
          name="tours"
          options={{
            title: 'Групповые',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="list"
          options={{
            title: 'Самостоятельные',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="map" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}