import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useRouteById } from '../../hooks/useRoutes'; // Импортируем новый хук
import { generateMapHtml } from './../components/mapHtml';

const YANDEX_API_KEY = '7f02d397-4c4b-4981-bf67-2a8c87129e61';
const PROXIMITY_THRESHOLD_METERS = 50;

// 📏 Функция расчета расстояния (без изменений)
const getDistanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function MapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  
  // 1. Используем хук React Query вместо синхронного getRouteById
  const { 
    data: route, 
    isLoading: isRouteLoading, 
    isError, 
    error 
  } = useRouteById(id);

  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const webViewRef = useRef<WebView>(null);
  
  // 🛡️ Храним уникальные ключи точек, которые уже были "достигнуты"
  // Используем Set для быстрого поиска O(1)
  const visitedPointsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Если маршрут еще не загрузился, не запускаем геолокацию
    if (!route) return;

    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Ошибка', 'Разрешите доступ к геопозиции в настройках телефона');
        return;
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 5,
        },
        (location) => {
          const { latitude, longitude } = location.coords;
          setCurrentLocation({ latitude, longitude });

          // 1. Передаем координаты в WebView
          if (webViewRef.current) {
            webViewRef.current.injectJavaScript(`
              window.updateUserPosition(${latitude}, ${longitude});
              true;
            `);
          }

          // 2. ПРОВЕРКА БЛИЗОСТИ К ТОЧКАМ
          route.points.forEach((point, index) => {
            // НОВЫЙ КЛЮЧ: используем title или координаты, так как detailId удален
            const pointKey = `${point.lat}_${point.lon}`; 

            if (visitedPointsRef.current.has(pointKey)) {
              return;
            }

            const distance = getDistanceInMeters(latitude, longitude, point.lat, point.lon);

            if (distance <= PROXIMITY_THRESHOLD_METERS) {
              console.log(`🎯 ДОСТИГНУТА ТОЧКА: "${point.title}"`);
              console.log(`   Дистанция: ${Math.round(distance)} м`);
              
              // 👉 ЗДЕСЬ БУДЕТ ВЫЗОВ ОЗВУЧКИ
              // if (point.detail?.audioUrl) { playAudio(point.detail.audioUrl); }

              visitedPointsRef.current.add(pointKey);

              // Опционально: автоматически открывать детали при приближении
              // if (point.detail) {
              //   router.push(`/detail/${id}?pointIndex=${index}`);
              // }
            }
          });
        }
      );

      return () => {
        subscription.remove();
      };
    })();
  }, [route, id]); // Зависимости: запускаем эффект, когда route загружен

  // 2. Обработка состояний загрузки и ошибок от React Query
  if (isRouteLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Загрузка маршрута...</Text>
      </View>
    );
  }

  if (isError || !route) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Ошибка: {error?.message || 'Маршрут не найден'}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Назад</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const htmlContent = generateMapHtml(YANDEX_API_KEY, route);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      
      if (data.type === 'LOG') console.log('🌐 [WebView]:', data.data);
      else if (data.type === 'CONSOLE_LOG') console.log('🌐 [WebView CONSOLE_LOG]:', data.data);
      else if (data.type === 'ERROR') console.error('🌐 [WebView ERROR]:', data.data);
      else if (data.type === 'WARN') console.warn('🌐 [WebView WARN]:', data.data);
      else if (data.type === 'OPEN_DETAIL') {
        // ВАЖНО: Теперь WebView должен передавать index или title точки, а не detailId
        // Пример: router.push(`/detail/${id}?pointIndex=${data.index}`);
        console.log('Открыть детали для точки:', data);
        router.push(`/detail/${id}?pointIndex=${data.index}`);
      }
      
    } catch (e) {
      console.log('🌐 [WebView RAW]:', event.nativeEvent.data);
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        style={styles.map}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Загрузка карты...</Text>
          </View>
        )}
        onMessage={handleMessage}
      />
      
      {currentLocation && (
        <View style={styles.locationPanel}>
          <Text style={styles.locationText}>
            📍 {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}
          </Text>
          <Text style={styles.visitedText}>
            Пройдено точек: {visitedPointsRef.current.size} из {route.points.length}
          </Text>
        </View>
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>← Назад</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  map: { flex: 1 },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  errorText: { fontSize: 16, color: 'red', textAlign: 'center', marginBottom: 20 },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 5,
  },
  backButtonText: { fontSize: 16, fontWeight: '600', color: '#007AFF' },
  locationPanel: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    elevation: 3,
  },
  locationText: { fontSize: 14, fontWeight: '600', color: '#333', textAlign: 'center' },
  visitedText: { fontSize: 12, color: '#34C759', textAlign: 'center', marginTop: 4, fontWeight: '600' },
});