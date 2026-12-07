
import {FlatList, RefreshControl, Text, View} from 'react-native';
import { Tour } from '../../hooks/useTours';
import { styles } from '@/app/styles';

interface ToursListProps {
  tours: Tour[];
  isLoading: boolean;
  onRefresh: () => void;
}

// Компонент для отображения отдельного тура
const TourItem = ({ tour }: { tour: Tour }) => {
  return (
    <View style={styles.card}>
      <View style={styles.imagePlaceholder}>
        <Text style={styles.imageText}>Фото</Text>
      </View>
      <View style={styles.tourInfo}>
        <Text style={styles.tourName}>{tour.title}</Text>
        <Text style={styles.tourDesc}>{tour.description}</Text>
        <View style={styles.tourDetails}>
          <Text style={styles.duration}>{tour.duration}</Text>
          <Text style={styles.price}>{tour.price} ₽</Text>
          <Text style={styles.rating}>★ {tour.rating}</Text>
        </View>
      </View>
    </View>
  );
};

export default function ToursList({ tours, isLoading, onRefresh }: ToursListProps) {
  return (
    <FlatList
      data={tours}
      renderItem={({ item }) => <TourItem tour={item} />}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={onRefresh}
          colors={['#007AFF']}
          tintColor="#007AFF"
        />
      }
    />
  );
}
