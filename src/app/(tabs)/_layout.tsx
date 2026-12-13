import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        // 🔥 ГЛАВНОЕ: учитываем безопасные зоны
        /*tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E5EA',
          paddingTop: 8,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8, // 🔥 Отступ снизу под home indicator
          height: 60 + insets.bottom, // 🔥 Высота включает безопасную зону
        },*/
        headerShown: false,
        // Если включите headerShown: true, добавьте:
        // headerStyle: {
        //   paddingTop: insets.top,
        //   height: 60 + insets.top,
        // },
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