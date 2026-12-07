import { router } from 'expo-router';
import {Text, TouchableOpacity} from 'react-native';
import type { AppRoute } from '../../data/routes';
import { styles } from '@/app/styles';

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
