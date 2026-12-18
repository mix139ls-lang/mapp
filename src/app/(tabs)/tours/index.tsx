import HeaderCustom from '@/app/components/HeaderCustom';
import { styles } from '@/app/styles';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { useTours } from '../../../hooks/useRoutes';
import RoutesList from '../../components/RoutesList';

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

  return (
    <View style={styles.container}>
      <HeaderCustom title='Самостоятельные маршруты' showBackButton={true}></HeaderCustom>

      <RoutesList 
        routes={routes || []} 
        isLoading={isLoading} 
        onRefresh={refetch}
        renderItemType="tour"
      />
    </View>
  );
}
