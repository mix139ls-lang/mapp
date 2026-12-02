import { Stack } from 'expo-router';

export default function ListStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Скрываем стандартный хедер, используем свои кнопки
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="map/[id]" />
      <Stack.Screen name="detail/[id]" />
    </Stack>
  );
}