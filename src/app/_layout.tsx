import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { PlayerProvider } from './components/PlayerContext';

export default function RootLayout() {
  // Создаем экземпляр QueryClient ОДИН раз при монтировании компонента.
  // Использование useState предотвращает пересоздание клиента при ре-рендерах (что важно для React Strict Mode).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // Данные считаются "свежими" 5 минут (не будут перезапрашиваться лишний раз)
            retry: 1, // Повторить запрос 1 раз при ошибке (полезно при плохом мобильном интернете)
            refetchOnWindowFocus: false, // Отключаем авто-обновление при возврате в приложение (экономит трафик)
            refetchOnReconnect: true, // Но обновляем, если интернет пропал и снова появился
          },
        },
      })
  );

  return (
    // Оборачиваем всё приложение в провайдер
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}