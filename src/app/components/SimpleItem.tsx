import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import type { AppRoute } from '../../data/routes';

interface SimpleItemProps {
  item: AppRoute;
}

export default function SimpleItem({ item }: SimpleItemProps) {
  return (
    <TouchableOpacity
      style={styles.simpleCard}
      activeOpacity={0.7}
      onPress={() => router.push(`/list/map/${item.id}`)}
    >
      <Text style={styles.simpleRouteName}>{item.name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  simpleCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  simpleRouteName: { fontSize: 16, color: '#333' }
});
