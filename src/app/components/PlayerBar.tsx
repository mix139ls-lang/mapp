import Slider from '@react-native-community/slider';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePlayer } from './PlayerContext';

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
    <View style={styles.wrap}>
      <View style={styles.top}>
        <Text style={styles.badge}>{mode === 'audio' ? '🎧 Аудио' : '🔊 Озвучка'}</Text>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>

        {isLoading ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : (
          <TouchableOpacity style={styles.btn} onPress={toggle}>
            <Text style={styles.btnText}>{isPlaying ? '⏸' : '▶️'}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.btn, styles.btnStop]} onPress={stop}>
          <Text style={styles.btnText}>✕</Text>
        </TouchableOpacity>
      </View>

      {mode === 'audio' && duration > 0 && (
        <View style={styles.row}>
          <Text style={styles.time}>{fmt(position)}</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={duration}
            value={position}
            onSlidingComplete={seekTo}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="#ddd"
            thumbTintColor="#007AFF"
          />
          <Text style={styles.time}>{fmt(duration)}</Text>
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.time}>Скорость</Text>
        <Slider
          style={styles.slider}
          minimumValue={0.5}
          maximumValue={2}
          step={0.1}
          value={rate}
          onSlidingComplete={setRate}
          minimumTrackTintColor="#34C759"
          maximumTrackTintColor="#ddd"
          thumbTintColor="#34C759"
        />
        <Text style={styles.time}>{rate.toFixed(1)}x</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { fontSize: 11, color: '#007AFF', fontWeight: '700' },
  title: { flex: 1, fontSize: 13, color: '#333' },
  btn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#007AFF', alignItems: 'center', justifyContent: 'center',
  },
  btnStop: { backgroundColor: '#8e8e93' },
  btnText: { color: '#fff', fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center' },
  slider: { flex: 1, height: 32, marginHorizontal: 6 },
  time: { fontSize: 11, color: '#666', minWidth: 46, textAlign: 'center' },
});