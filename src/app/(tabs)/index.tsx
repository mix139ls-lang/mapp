import { SafeAreaView, StyleSheet, Text, View } from 'react-native';


export default function IndexScreen() {
  // Вызываем хук. Он вернет данные, состояния и функцию для принудительного обновления



  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Информация</Text>
      </View>

      <View style={styles.container}>
        <Text>Вы можете посмотреть аудио экскурсии для самостоятельной прогулки или туры для посещения с нашими экскурсоводами.</Text>
      </View>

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
