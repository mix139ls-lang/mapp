import { Stack } from 'expo-router';
import { PlayerProvider } from './components/PlayerContext';

export default function RootLayout() {
  return (
    <PlayerProvider>
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Маршруты' }} />
      <Stack.Screen name="map/[id]" options={{ title: 'Карта' }} />

      <Stack.Screen 
        name="detail/[id]" 
        options={{ 
          presentation: 'modal',
          headerShown: false,
        }} 
      />

    </Stack>
    </PlayerProvider>
  );
}