import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PlayerProvider } from './components/PlayerContext';

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            retry: 1,
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
          },
        },
      })
  );

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <PlayerProvider>
          <Stack>
            {/* 
              Мы рендерим всю группу (tabs) как один экран в корневом стеке.
              headerShown: false важен, чтобы заголовком управляли сами табы.
            */}
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </PlayerProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}