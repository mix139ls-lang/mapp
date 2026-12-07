import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import type { TourTimeSlot } from '../data/routes';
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
        <Text style={styles.text}>Записаться на экскурсию</Text>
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

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    backgroundColor: '#34C759',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});