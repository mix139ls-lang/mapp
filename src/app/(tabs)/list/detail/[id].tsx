import { styles } from '@/app/styles';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouteById } from '../../../../hooks/useRoutes';
import { PlayerBar } from '../../../components/PlayerBar';
import { usePlayer } from '../../../components/PlayerContext';

export default function DetailScreen() {
  const { id, pointIndex } = useLocalSearchParams<{ id: string; pointIndex: string }>();
  
  const { data: route, isLoading, isError, error } = useRouteById(id);

  const { play, currentId, isPlaying, mode } = usePlayer();

  console.log('DetailScreen', route, id, pointIndex);

  const active = currentId === id && isPlaying;
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Загрузка деталей...</Text>
      </View>
    );
  }

  if (isError || !route) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Ошибка: {error?.message || 'Данные не найдены'}</Text>
      </View>
    );
  }

  const index = parseInt(pointIndex, 10);
  const point = route.points[index];
  const info = point?.detail;
  console.log('DetailScreen info', JSON.stringify(info));

  if (!info || !point) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Информация о точке отсутствует</Text>
      </View>
    );
  }

  const onListen = () =>
    play({
      id: id || '',
      title: info.title,
      text: info.text,
      audioUrl: info.audioUrl, // может не быть — тогда TTS
    });

  return (
    <View style={styles.root}>
      {/* тот же плеер, общее состояние */}
      <PlayerBar />
      
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{info.title}</Text>

          {!!info.image && (
            <Image source={{ uri: info.image }} style={styles.image} resizeMode="cover" />
          )}

          <TouchableOpacity
            style={[styles.listenBtn, active && styles.listenBtnActive]}
            onPress={onListen}
          >
            <Text style={styles.listenText}>
              {active
                ? '⏹ Остановить'
                : '🎧 Слушать аудио'
              }
            </Text>
          </TouchableOpacity>

          
          <Text style={styles.text}>{info.text}</Text>


          <Text style={styles.hint}>
            Проведена автоматическая обработка текста, возможны неточности
          </Text>
        </View>
      </ScrollView>

    </View>
  );
}
