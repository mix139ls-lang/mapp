import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import type { TourTimeSlot } from '../../data/routes';
import { useBookTour } from '../../hooks/useRoutes';

// Русская локализация для календаря
LocaleConfig.locales['ru'] = {
  monthNames: [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ],
  monthNamesShort: [
    'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
    'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
  ],
  dayNames: [
    'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
    'Четверг', 'Пятница', 'Суббота'
  ],
  dayNamesShort: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  today: 'Сегодня'
};
LocaleConfig.defaultLocale = 'ru';

interface BookingModalProps {
  visible: boolean;
  onClose: () => void;
  tourId: string;
  tourName: string;
  availableSlots?: TourTimeSlot[];
  onSuccess?: () => void;
}

export const BookingModal = ({
  visible,
  onClose,
  tourId,
  tourName,
  availableSlots = [],
  onSuccess,
}: BookingModalProps) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const { mutate, isPending } = useBookTour();

  useEffect(() => {
    if (visible && availableSlots.length > 0) {
      const sortedDates = [...availableSlots]
        .map(s => s.date)
        .sort((a, b) => a.localeCompare(b));
      
      const today = new Date().toISOString().split('T')[0];
      const firstFutureDate = sortedDates.find(d => d >= today) || sortedDates[0];
      
      setSelectedDate(firstFutureDate);
      setSelectedTime(null);
    } else if (visible) {
      setSelectedDate('');
      setSelectedTime(null);
    }
  }, [visible, availableSlots]);

  // 🔥 ИЗМЕНЕННЫЙ markedDates: все даты серые, доступные с обводкой
  const markedDates = useMemo(() => {
    const marked: any = {};
    const today = new Date().toISOString().split('T')[0];

    // Все даты из availableSlots — с обводкой
    availableSlots.forEach(slot => {
      const isPast = slot.date < today;
      const isSelected = slot.date === selectedDate;
      
      marked[slot.date] = {
        marked: !isPast,
        disabled: isPast,
        disableTouchEvent: isPast,
        selected: isSelected,
        // 🔥 Обводка для доступных дат
        borderWidth: isPast ? 0 : 2,
        borderColor: isPast ? 'transparent' : isSelected ? '#007AFF' : '#007AFF',
        // 🔥 Цвет текста: серый для всех, белый для выбранной
        textColor: isSelected ? '#fff' : '#999',
        // Фон только для выбранной даты
        selectedColor: isSelected ? '#007AFF' : 'transparent',
      };
    });

    return marked;
  }, [availableSlots, selectedDate]);

  const availableTimes = useMemo(() => {
    if (!selectedDate) return [];
    const slot = availableSlots.find(s => s.date === selectedDate);
    return slot?.times || [];
  }, [selectedDate, availableSlots]);

  const handleDayPress = (day: { dateString: string; timestamp: number }) => {
    const isAvailable = availableSlots.some(s => s.date === day.dateString);
    if (!isAvailable) return;

    setSelectedDate(day.dateString);
    const slot = availableSlots.find(s => s.date === day.dateString);
    if (!slot?.times.includes(selectedTime || '')) {
      setSelectedTime(null);
    }
  };

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    setPhone(cleaned);
  };

  const validate = (): string | null => {
    if (fullName.trim().length < 2) return 'Введите ФИО (минимум 2 символа)';
    if (phone.length < 10) return 'Введите корректный номер телефона';
    if (!selectedDate) return 'Выберите дату экскурсии';
    if (availableTimes.length === 0) return 'На выбранную дату нет доступных времён';
    if (!selectedTime) return 'Выберите время экскурсии';
    return null;
  };

  const handleSubmit = () => {
    const error = validate();
    if (error) {
      Alert.alert('Ошибка', error);
      return;
    }

    mutate(
      {
        tourId,
        fullName: fullName.trim(),
        phone,
        date: selectedDate,
        time: selectedTime!,
      },
      {
        onSuccess: () => {
          Alert.alert('Успешно!', 'Ваша заявка принята. Мы свяжемся с вами для подтверждения.', [
            { text: 'OK', onPress: () => {
              resetForm();
              onClose();
              onSuccess?.();
            }},
          ]);
        },
        onError: (err) => {
          Alert.alert('Ошибка', err.message || 'Не удалось отправить заявку');
        },
      }
    );
  };

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setSelectedDate('');
    setSelectedTime(null);
  };

  const handleClose = () => {
    if (isPending) return;
    resetForm();
    onClose();
  };

  const formatSelectedDate = (dateStr: string) => {
    if (!dateStr) return 'Выберите дату';
    const [y, m, d] = dateStr.split('-');
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Запись на экскурсию</Text>
            <TouchableOpacity onPress={handleClose} disabled={isPending}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.tourName}>{tourName}</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>ФИО *</Text>
            <TextInput
              style={styles.input}
              placeholder="Иванов Иван Иванович"
              value={fullName}
              onChangeText={setFullName}
              editable={!isPending}
            />

            <Text style={styles.label}>Телефон *</Text>
            <TextInput
              style={styles.input}
              placeholder="+7 (999) 123-45-67"
              value={phone}
              onChangeText={handlePhoneChange}
              keyboardType="phone-pad"
              editable={!isPending}
            />

            <Text style={styles.label}>Дата экскурсии *</Text>
            <View style={styles.calendarWrapper}>
              <Calendar
                current={selectedDate || new Date().toISOString().split('T')[0]}
                onDayPress={handleDayPress}
                markedDates={markedDates}
                markingType={'simple'}
                minDate={new Date().toISOString().split('T')[0]}
                hideExtraDays={true}
                firstDay={1}
                // 🔥 ИЗМЕНЕННАЯ ТЕМА: все дни серые по умолчанию
                theme={{
                  backgroundColor: '#ffffff',
                  calendarBackground: '#ffffff',
                  textSectionTitleColor: '#888',
                  selectedDayBackgroundColor: '#007AFF',
                  selectedDayTextColor: '#ffffff',
                  todayTextColor: '#999', // 🔥 Сегодня тоже серый
                  dayTextColor: '#999', // 🔥 ВСЕ ДНИ СЕРЫЕ ПО УМОЛЧАНИЮ
                  textDisabledColor: '#d9e1e8',
                  monthTextColor: '#333',
                  textMonthFontWeight: '600',
                  arrowColor: '#007AFF',
                  indicatorColor: '#007AFF',
                }}
                disableAllTouchEventsForDisabledDays={true}
              />
            </View>

            {selectedDate && (
              <Text style={styles.selectedDateText}>
                Выбрана: {formatSelectedDate(selectedDate)}
              </Text>
            )}

            <Text style={styles.label}>Время экскурсии *</Text>
            {!selectedDate ? (
              <View style={styles.hint}>
                <Text style={styles.hintText}>Сначала выберите дату в календаре</Text>
              </View>
            ) : availableTimes.length === 0 ? (
              <View style={styles.noSlots}>
                <Text style={styles.noSlotsText}>
                  На выбранную дату нет доступных времён. Выберите другую дату.
                </Text>
              </View>
            ) : (
              <View style={styles.timeContainer}>
                {availableTimes.map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeOption,
                      selectedTime === time && styles.timeOptionActive,
                    ]}
                    onPress={() => setSelectedTime(time)}
                    disabled={isPending}
                  >
                    <View style={[
                      styles.radioOuter,
                      selectedTime === time && styles.radioOuterActive,
                    ]}>
                      {selectedTime === time && <View style={styles.radioInner} />}
                    </View>
                    <Text style={[
                      styles.timeText,
                      selectedTime === time && styles.timeTextActive,
                    ]}>
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>

          <TouchableOpacity
            style={[styles.submitButton, isPending && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>Записаться</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  closeIcon: {
    fontSize: 24,
    color: '#888',
    padding: 8,
  },
  tourName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  calendarWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    overflow: 'hidden',
  },
  selectedDateText: {
    fontSize: 13,
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  hint: {
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    alignItems: 'center',
  },
  hintText: {
    fontSize: 14,
    color: '#888',
  },
  noSlots: {
    padding: 16,
    backgroundColor: '#fff3cd',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  noSlotsText: {
    fontSize: 14,
    color: '#856404',
  },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#fafafa',
  },
  timeOptionActive: {
    borderColor: '#007AFF',
    backgroundColor: '#e7f1ff',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  radioOuterActive: {
    borderColor: '#007AFF',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  timeText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  timeTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#aaa',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});