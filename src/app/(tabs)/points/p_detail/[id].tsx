import HeaderCustom from '@/app/components/HeaderCustom';
import { styles } from '@/app/styles';
import { usePointById } from '@/hooks/useRoutes';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { PlayerBar } from '../../../components/PlayerBar';
import { usePlayer } from '../../../components/PlayerContext';

export default function DetailPointScreen() {
  const { id } = useLocalSearchParams<{ id: string; }>();
  
  const { data: route, isLoading, isError, error } = usePointById(id);

  const { play, currentId, isPlaying, mode } = usePlayer();

  console.log('DetailScreen', route, id);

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

  const info = route?.detail;
  console.log('DetailScreen info', JSON.stringify(info));

  if (!info || !route) {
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
    <View style={styles.containerWhite}>
      {/* тот же плеер, общее состояние */}
      <PlayerBar />
      
      <HeaderCustom title={info.title} showBackButton={true}></HeaderCustom>

      <ScrollView style={styles.container}>
        <View style={styles.content}>

          {!!info.image && (
            <View><Text>{info.image}</Text>
            <Image source={{ uri: info.image }} style={styles.image} resizeMode="cover" />
            </View>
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
