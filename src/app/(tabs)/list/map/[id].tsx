import { YANDEX_API_KEY } from '@/settings';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {ActivityIndicator, Alert, Text, TouchableOpacity, View} from 'react-native'; // Linking убран, так как он не обязателен для базового функционала
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useRouteById } from '../../../../hooks/useRoutes';
import { generateMapHtml } from '../../../components/mapHtml';
import { usePlayer } from '../../../components/PlayerContext';
import { ProximityToast } from '../../../components/ProximityToast';
import { styles } from '@/app/styles';

const PROXIMITY_THRESHOLD_METERS = 50;

const getDistanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function MapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { play } = usePlayer();
  
  const { data: route, isLoading: isRouteLoading, isError, error } = useRouteById(id);

  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // 👈 СОСТОЯНИЕ ДЛЯ КНОПКИ СТАРТА
  const [isRouteStarted, setIsRouteStarted] = useState(false);

  const webViewRef = useRef<WebView>(null);
  const visitedPointsRef = useRef<Set<string>>(new Set());

  // 👈 ЭФФЕКТ ЗАПУСКАЕТСЯ ТОЛЬКО ПРИ НАЖАТИИ КНОПКИ
  useEffect(() => {
    if (!route || !isRouteStarted) return;

    (async () => {
      // 1. Запрашиваем разрешение. На Android это покажет системное окно, если оно еще не было дано/отклонено навсегда.
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      console.log('status', status);
      if (status !== 'granted') {
        Alert.alert(
          'Доступ запрещен', 
          'Для работы маршрута необходим доступ к геопозиции. Пожалуйста, разрешите его в настройках приложения.',
          [{ text: 'OK', onPress: () => setIsRouteStarted(false) }]
        );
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

          if (webViewRef.current) {
            webViewRef.current.injectJavaScript(`
              window.updateUserPosition(${latitude}, ${longitude});
              true;
            `);
          }

          route.points.forEach((point) => {
            const pointKey = point.id ?? `${point.lat}_${point.lon}`; 

            if (visitedPointsRef.current.has(pointKey)) {
              return;
            }

            const distance = getDistanceInMeters(latitude, longitude, point.lat, point.lon);

            if (distance <= PROXIMITY_THRESHOLD_METERS) {
              console.log(`🎯 ДОСТИГНУТА ТОЧКА: "${point.name}"`);
              
              setToastMessage(point.name ?? '');
              visitedPointsRef.current.add(pointKey);

              const pointData = point.detail || point;              
              play({
                id: `${id}_${point.id}`,
                title: (pointData as any).title || point.name || '',
                text: pointData.text || point.description || 'Описание отсутствует',
                audioUrl: pointData.audioUrl || null,
              });
            }
          });
        }
      );

      return () => {
        subscription.remove();
      };
    })();
  }, [route, id, isRouteStarted, play]);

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
        router.push(`/list/detail/${id}?pointId=${data.pointId}`);
      }
    } catch (e) {
      console.log('🌐 [WebView RAW]:', event.nativeEvent.data);
    }
  };

  return (
    <View style={styles.container}>
      <ProximityToast message={toastMessage} />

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
      
      {/* 👈 КНОПКА "НАЧАТЬ МАРШРУТ" */}
      {!isRouteStarted && (
        <TouchableOpacity 
          style={styles.startButton} 
          onPress={() => setIsRouteStarted(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.startButtonText}>▶ Начать маршрут</Text>
        </TouchableOpacity>
      )}

      {/* 👈 ПАНЕЛЬ ЛОКАЦИИ (только после старта) */}
      {isRouteStarted && currentLocation && (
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
