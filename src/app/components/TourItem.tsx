import { router } from 'expo-router';
import {Text, TouchableOpacity} from 'react-native';
import type { AppRoute } from '../../data/routes';
import { styles } from '@/app/styles';

interface DetailedItemProps {
  item: AppRoute;
}

export default function TourItem({ item }: DetailedItemProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => router.push(`/tours/t_map/${item.id}`)}
    >
      <Text style={styles.routeName}>{item.name}</Text>
      <Text style={styles.routeDesc}>{item.description}</Text>
      <Text style={styles.pointsCount}>
        Точек в маршруте: {item.points.length}
      </Text>
    </TouchableOpacity>
  );
}
