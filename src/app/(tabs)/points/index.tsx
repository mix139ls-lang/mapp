import HeaderCustom from '@/app/components/HeaderCustom';
import { generateUnitsMapHtml } from '@/app/components/mapHtmlPoints';
import { styles } from '@/app/styles';
import { usePoints } from '@/hooks/useRoutes';
import { YANDEX_API_KEY } from '@/settings';
import { router } from 'expo-router';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';

export default function PointsListScreen() {
  // Вызываем хук. Он вернет данные, состояния и функцию для принудительного обновления
  const {
    data: points,
    isLoading,
    isError,
    error,
    refetch
  } = usePoints();

  //console.log('points', points.map((point) => (point.full_name || 'unit', point.lat)));

  // 1. Состояние загрузки
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Загрузка маршрутов...</Text>
        </View>
      </View>
    );
  }

  // 2. Состояние ошибки
  if (isError) {
    return (
      <View style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Ошибка: {error?.message}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Повторить попытку</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const htmlContent = generateUnitsMapHtml(YANDEX_API_KEY, points);


  const handleMessage = (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === 'LOG') console.log('🌐 [WebView]:', data.data);
        else if (data.type === 'CONSOLE_LOG') console.log('🌐 [WebView CONSOLE_LOG]:', data);
        else if (data.type === 'ERROR') console.error('🌐 [WebView ERROR]:', data);
        else if (data.type === 'WARN') console.warn('🌐 [WebView WARN]:', data);
        else if (data.type === 'OPEN_DETAIL') {
console.log('OPEN_DETAIL', data);
          router.push(`/points/p_detail/${data.index}`);
        }
      } catch (e) {
        console.log('🌐 [WebView RAW]:', event.nativeEvent.data);
      }
    };

  
  return (
    <View style={styles.root}>
      {/* Шапка с кнопкой закрытия */}

      <HeaderCustom title="Достопримечательности" showBackButton={true}></HeaderCustom>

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
                onMessage={handleMessage}
              />
    </View>
  );
}

