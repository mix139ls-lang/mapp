import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },

  // Стили загрузки и ошибки
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },
  errorText: { fontSize: 16, color: '#ff3b30', textAlign: 'center', marginBottom: 16 },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8
  },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // Стили списка
  header: { 
    padding: 20, 
    backgroundColor: '#fff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 12 },
});
