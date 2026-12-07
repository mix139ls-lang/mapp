import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import type { AppRoute } from '../../data/routes';

interface DetailedItemProps {
  item: AppRoute;
}

export default function DetailedItem({ item }: DetailedItemProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => router.push(`/list/map/${item.id}`)}
    >
      <Text style={styles.routeName}>{item.name}</Text>
      <Text style={styles.routeDesc}>{item.description}</Text>
      <Text style={styles.pointsCount}>
        Точек в маршруте: {item.points.length}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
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
  pointsCount: { fontSize: 12, color: '#007AFF', fontWeight: '600' },
});
