import { useEffect, useRef } from 'react';
import {Animated, Text, View} from 'react-native';
import { styles } from '@/app/styles';

interface ProximityToastProps {
  message: string | null;
}

export const ProximityToast = ({ message }: ProximityToastProps) => {
  // Начальная позиция: -100 (спрятан за верхней границей экрана)
  const slideAnim = useRef(new Animated.Value(-300)).current;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (message) {
      // 1. Выезжаем вниз
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();

      // 2. Ждем 3.5 секунды и уезжаем обратно наверх
      timeoutRef.current = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -300,
          duration: 400,
          useNativeDriver: true,
        }).start();
      }, 3500);
    }

    // Очистка таймера при размонтировании или смене сообщения
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [message]);

  // Если сообщения нет, ничего не рендерим
  if (!message) return null;

  return (
    <Animated.View 
      style={[
        styles.toastContainer, 
        { transform: [{ translateY: slideAnim }] }
      ]}
    >
      <View style={styles.toastIconContainer}>
        <Text style={styles.toastIcon}>📍</Text>
      </View>
      <View style={styles.toastTextContainer}>
        <Text style={styles.toastTitle}>Точка маршрута рядом!</Text>
        <Text style={styles.toastMessage} numberOfLines={2}>{message}</Text>
      </View>
    </Animated.View>
  );
};
