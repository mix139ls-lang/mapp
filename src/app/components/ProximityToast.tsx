import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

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
        styles.container, 
        { transform: [{ translateY: slideAnim }] }
      ]}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>📍</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>Точка маршрута рядом!</Text>
        <Text style={styles.message} numberOfLines={2}>{message}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60, // Отступ сверху, чтобы не перекрывать статус-бар
    left: 20,
    right: 20,
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 30, 30, 0.9)', // Темный полупрозрачный фон
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 9999, // Поверх всего, включая WebView
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#34C759', // Зеленый цвет для привлечения внимания
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  message: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});