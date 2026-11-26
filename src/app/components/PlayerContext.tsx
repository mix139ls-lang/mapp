import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useRef, useState,
} from 'react';

export type PlayerMode = 'audio' | 'speech';

export interface PlayRequest {
  id: string;
  title: string;
  text: string;
  audioUrl?: string | null;
}

interface PlayerState {
  mode: PlayerMode | null;
  currentId: string | null;
  title: string | null;
  isPlaying: boolean;
  isLoading: boolean;
  position: number;   // мс (только audio)
  duration: number;   // мс (только audio)
  rate: number;
  play: (req: PlayRequest) => Promise<void>;
  toggle: () => Promise<void>;
  stop: () => Promise<void>;
  seekTo: (ms: number) => Promise<void>;
  setRate: (rate: number) => Promise<void>;
}

const PlayerCtx = createContext<PlayerState | null>(null);
const { Provider } = PlayerCtx; // не пишем <Ctx.Provider> в JSX

export function PlayerProvider({ children }: { children: ReactNode }) {
  const playerRef = useRef<AudioPlayer | null>(null);
  const subRef = useRef<{ remove: () => void } | null>(null);
  const speechReqRef = useRef<PlayRequest | null>(null);
  const rateRef = useRef(1);

  const [mode, setMode] = useState<PlayerMode | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);

  useEffect(() => {
    return () => {
      subRef.current?.remove();
      playerRef.current?.remove();
      Speech.stop();
    };
  }, []);

  // ---------- утилиты ----------

  const resetState = () => {
    setMode(null);
    setCurrentId(null);
    setTitle(null);
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);
  };

  const destroyPlayer = () => {
    subRef.current?.remove();
    subRef.current = null;
    try {
      playerRef.current?.remove();
    } catch {}
    playerRef.current = null;
  };

  const stopSpeech = () => {
    try { Speech.stop(); } catch {}
    speechReqRef.current = null;
  };

  // ---------- AUDIO (expo-audio) ----------

  const playAudio = async (req: PlayRequest) => {
    destroyPlayer();

    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'duckOthers',
    });

    const player = createAudioPlayer({ uri: req.audioUrl as string });
    playerRef.current = player;

    subRef.current = player.addListener('playbackStatusUpdate', (status: any) => {
      if (!status?.isLoaded && status?.isLoaded !== undefined) return;
      setPosition(Math.round((status.currentTime ?? 0) * 1000));
      setDuration(Math.round((status.duration ?? 0) * 1000));
      setIsPlaying(!!status.playing);
      if (status.didJustFinish) {
        setIsPlaying(false);
        setPosition(0);
      }
    });

    player.playbackRate = rateRef.current;
    (player as any).shouldCorrectPitch = true;
    player.play();

    setMode('audio');
    setIsPlaying(true);
  };

  // ---------- SPEECH (TTS) ----------

  const playSpeech = (req: PlayRequest) => {
    stopSpeech();
    speechReqRef.current = req;
    setMode('speech');
    setPosition(0);
    setDuration(0);
    setIsPlaying(true);

    Speech.speak(req.text, {
      language: 'ru-RU',
      rate: rateRef.current,
      pitch: 1,
      onDone: () => {
        setIsPlaying(false);
        speechReqRef.current = null;
      },
      onStopped: () => setIsPlaying(false),
      onError: (e) => {
        console.error('TTS error:', e);
        setIsPlaying(false);
      },
    });
  };

  // ---------- публичное API ----------

  const play = async (req: PlayRequest) => {
    if (currentId === req.id && isPlaying) {
      await stop();
      return;
    }

    setIsLoading(true);
    setCurrentId(req.id);
    setTitle(req.title);

    try {
      if (req.audioUrl) {
        stopSpeech();
        await playAudio(req);
      } else {
        destroyPlayer();
        playSpeech(req);
      }
    } catch (e) {
      console.error('Ошибка аудио, переключаемся на TTS:', e);
      try {
        playSpeech(req); // фолбэк, если файл не открылся
      } catch {
        resetState();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggle = async () => {
    if (mode === 'audio' && playerRef.current) {
      if (isPlaying) playerRef.current.pause();
      else playerRef.current.play();
      return;
    }
    if (mode === 'speech') {
      if (isPlaying) {
        Speech.pause();
        setIsPlaying(false);
      } else {
        try {
          await Speech.resume();
          setIsPlaying(true);
        } catch {
          if (speechReqRef.current) playSpeech(speechReqRef.current);
        }
      }
    }
  };

  const stop = async () => {
    destroyPlayer();
    stopSpeech();
    resetState();
  };

  const seekTo = async (ms: number) => {
    if (mode === 'audio' && playerRef.current) {
      await playerRef.current.seekTo(ms / 1000); // expo-audio в секундах
      setPosition(ms);
    }
  };

  const setRate = async (value: number) => {
    rateRef.current = value;
    setRateState(value);

    if (mode === 'audio' && playerRef.current) {
      playerRef.current.playbackRate = value;
      (playerRef.current as any).shouldCorrectPitch = true;
    } else if (mode === 'speech' && speechReqRef.current) {
      playSpeech(speechReqRef.current); // у TTS скорость только через перезапуск
    }
  };

  const value: PlayerState = {
    mode, currentId, title, isPlaying, isLoading,
    position, duration, rate,
    play, toggle, stop, seekTo, setRate,
  };

  return <Provider value={value}>{children}</Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerCtx);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}