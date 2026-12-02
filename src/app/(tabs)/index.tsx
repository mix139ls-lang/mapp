import {
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from 'react-native';

export default function RoutesListScreen() {
  // Вызываем хук. Он вернет данные, состояния и функцию для принудительного обновления

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺 Мои маршруты</Text>
      </View>
      
        <Text style={styles.headerTitle}>🗺 Мои маршруты</Text>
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

  // Стили списка (ваши исходные, слегка дополненные)
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  routeName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  routeDesc: { fontSize: 14, color: '#666', marginBottom: 8 },
  pointsCount: { fontSize: 12, color: '#007AFF', fontWeight: '600' }
});