import { BookButton } from '@/app/components/BookButton';
import { YANDEX_API_KEY } from '@/settings'; // 👈 Ваш ключ API
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import {ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View} from 'react-native';
import { WebView } from 'react-native-webview'; // 👈 Добавляем WebView
import { useTourById } from '../../../../hooks/useRoutes';
import { generateSimpleMapHtml } from '../../../components/mapHtmlSimple'; // Или generateSimpleMapHtml, если вы применили упрощение
import { styles } from '@/app/styles';

export default function TourMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: route, isLoading, isError, error } = useTourById(id);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Загрузка деталей...</Text>
      </View>
    );
  }

  if (isError || !route) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Ошибка: {error?.message || 'Данные не найдены'}</Text>
        <TouchableOpacity style={styles.backButtonGlobal} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>
    );
  }

  // Генерируем HTML только если есть точки для построения маршрута
  const hasPoints = route.points && route.points.length > 0;
  const htmlContent = hasPoints ? generateSimpleMapHtml(YANDEX_API_KEY, route) : '';

  return (
    <View style={styles.root}>
      {/* Шапка с кнопкой закрытия */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>{route.name}</Text>

          <BookButton
              style={{ marginBottom: 16 }}
              tourId={route.id}
              tourName={route.name}
              availableSlots={route.availableSlots}
              onSuccess={() => {
                console.log('✅ Заявка успешно отправлена');
                // Можно обновить данные, показать уведомление и т.д.
              }}
            />

          {/* 👈 БЛОК С КАРТОЙ (половина экрана / фиксированная высота) */}
          {hasPoints ? (
            <View style={styles.mapContainer}>
              <WebView
                source={{ html: htmlContent }}
                style={styles.webview}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                scrollEnabled={false} // 🔥 ВАЖНО: отключает скролл внутри WebView, чтобы не конфликтовал с ScrollView
                startInLoadingState={true}
                renderLoading={() => (
                  <View style={styles.mapLoading}>
                    <ActivityIndicator size="small" color="#007AFF" />
                    <Text style={styles.mapLoadingText}>Загрузка карты...</Text>
                  </View>
                )}
              />
            </View>
          ) : null
          }

          {!!route.image && (
            <Image source={{ uri: route.image }} style={styles.image} resizeMode="cover" />
          )}

          <Text style={styles.text}>{route.description}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
