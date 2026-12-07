import {ActivityIndicator, SafeAreaView, Text, TouchableOpacity, View} from 'react-native';
import { useTours } from '../../../hooks/useRoutes';
import RoutesList from '../../components/RoutesList';
import { styles } from '@/app/styles';

export default function RoutesListScreen() {
  // Вызываем хук. Он вернет данные, состояния и функцию для принудительного обновления
  const {
    data: routes,
    isLoading,
    isError,
    error,
    refetch
  } = useTours();

  // 1. Состояние загрузки
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Загрузка маршрутов...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 2. Состояние ошибки
  if (isError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Ошибка: {error?.message}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Повторить попытку</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺 Мои маршруты</Text>
      </View>

      <RoutesList 
        routes={routes || []} 
        isLoading={isLoading} 
        onRefresh={refetch}
        renderItemType="tour"
      />
    </SafeAreaView>
  );
}
