import { router } from 'expo-router';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { routesData } from '../data/routes';

export default function RoutesListScreen() {
  const renderItem = ({ item }: { item: typeof routesData[0] }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => {
        // Переход на экран карты с передачей ID в параметрах URL
        console.log('press', item);
        router.push(`/map/${item.id}`);
      }}
    >
      <Text style={styles.routeName}>{item.name}</Text>
      <Text style={styles.routeDesc}>{item.description}</Text>
      <Text style={styles.pointsCount}>Точек в маршруте: {item.points.length}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺 Мои маршруты</Text>
      </View>
      <FlatList
        data={routesData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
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