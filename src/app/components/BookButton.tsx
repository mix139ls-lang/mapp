import { styles } from '@/app/styles';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import type { TourTimeSlot } from '../../data/routes';
import { BookingModal } from './BookingModal';

interface BookButtonProps {
  tourId: string;
  tourName: string;
  availableSlots?: TourTimeSlot[];
  onSuccess?: () => void;
}

export const BookButton = ({ tourId, tourName, availableSlots, onSuccess }: BookButtonProps) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.button}
        onPress={() => setIsModalVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="calendar-outline" size={20} color="#fff" style={styles.icon} />
        <Text style={styles.buttonText}>Записаться на экскурсию</Text>
      </TouchableOpacity>

      <BookingModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        tourId={tourId}
        tourName={tourName}
        availableSlots={availableSlots}
        onSuccess={onSuccess}
      />
    </>
  );
};
