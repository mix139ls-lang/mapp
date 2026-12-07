import { Stack } from 'expo-router';

export default function ListStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Скрываем стандартный хедер, используем свои кнопки
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="t_map/[id]" />
      <Stack.Screen name="t_detail/[id]" />
    </Stack>
  );
}