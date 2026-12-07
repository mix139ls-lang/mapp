import Slider from '@react-native-community/slider';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import { usePlayer } from './PlayerContext';
import { styles } from '@/app/styles';

const fmt = (ms: number) => {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export function PlayerBar() {
  const {
    mode, title, isPlaying, isLoading,
    position, duration, rate, toggle, stop, seekTo, setRate,
  } = usePlayer();

  if (!mode) return null;

  return (
    <View style={styles.playerWrap}>
      <View style={styles.playerTop}>
        <Text style={styles.playerBadge}>{mode === 'audio' ? '🎧 Аудио' : '🔊 Озвучка'}</Text>
        <Text style={styles.playerTitle} numberOfLines={1}>{title}</Text>

        {isLoading ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : (
          <TouchableOpacity style={styles.playerBtn} onPress={toggle}>
            <Text style={styles.playerBtnText}>{isPlaying ? '⏸' : '▶️'}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.playerBtn, styles.playerBtnStop]} onPress={stop}>
          <Text style={styles.playerBtnText}>✕</Text>
        </TouchableOpacity>
      </View>

      {mode === 'audio' && duration > 0 && (
        <View style={styles.playerRow}>
          <Text style={styles.playerTime}>{fmt(position)}</Text>
          <Slider
            style={styles.playerSlider}
            minimumValue={0}
            maximumValue={duration}
            value={position}
            onSlidingComplete={seekTo}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="#ddd"
            thumbTintColor="#007AFF"
          />
          <Text style={styles.playerTime}>{fmt(duration)}</Text>
        </View>
      )}

      <View style={styles.playerRow}>
        <Text style={styles.playerTime}>Скорость</Text>
        <Slider
          style={styles.playerSlider}
          minimumValue={0.5}
          maximumValue={2}
          step={0.1}
          value={rate}
          onSlidingComplete={setRate}
          minimumTrackTintColor="#34C759"
          maximumTrackTintColor="#ddd"
          thumbTintColor="#34C759"
        />
        <Text style={styles.playerTime}>{rate.toFixed(1)}x</Text>
      </View>
    </View>
  );
}
