import { BookButton } from '@/app/components/BookButton';
import { YANDEX_API_KEY } from '@/settings'; // 👈 Ваш ключ API
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview'; // 👈 Добавляем WebView
import { useTourById } from '../../../../hooks/useRoutes';
import { generateSimpleMapHtml } from '../../../components/mapHtmlSimple'; // Или generateSimpleMapHtml, если вы применили упрощение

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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  container: { flex: 1 },
  
  header: { 
    height: 60, 
    justifyContent: 'flex-end', 
    alignItems: 'flex-end', 
    paddingRight: 15, 
    paddingBottom: 10,
    backgroundColor: '#fff',
  },
  closeButton: { 
    width: 36, 
    height: 36, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#f0f0f0', 
    borderRadius: 18, 
  },
  
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  
  // 👈 СТИЛИ ДЛЯ БЛОКА КАРТЫ
  mapContainer: {
    width: '100%',
    height: 350, // Фиксированная высота (~половина экрана мобильного)
    borderRadius: 16,
    overflow: 'hidden', // Обрезает углы WebView по радиусу
    marginBottom: 20,
    backgroundColor: '#e0e0e0', // Цвет фона во время загрузки
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  webview: {
    flex: 1,
  },
  mapLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapLoadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  noMapContainer: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 16,
    marginBottom: 20,
  },
  noMapText: {
    marginTop: 8,
    fontSize: 14,
    color: '#888',
  },

  image: { width: '100%', height: 200, borderRadius: 12, marginBottom: 15 },
  text: { fontSize: 16, lineHeight: 24, color: '#555' },
  
  loadingText: { marginTop: 10, fontSize: 16, color: '#666', textAlign: 'center' },
  errorText: { fontSize: 16, color: 'red', textAlign: 'center', marginBottom: 20 },
  
  backButtonGlobal: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 5,
  },
});