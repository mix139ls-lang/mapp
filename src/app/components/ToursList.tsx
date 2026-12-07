
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Tour } from '../../hooks/useTours';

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

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imagePlaceholder: {
    height: 180,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageText: { fontSize: 16, color: '#666' },
  tourInfo: { padding: 16 },
  tourName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  tourDesc: { fontSize: 14, color: '#666', marginBottom: 12, lineHeight: 20 },
  tourDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  duration: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
  price: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  rating: { fontSize: 14, color: '#ff9500', fontWeight: '600' },
});
