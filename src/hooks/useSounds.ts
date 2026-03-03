import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Sound types and their configurations
const SOUND_CONFIG = {
  fanfare: { frequency: 800, duration: 400 },
  success: { frequency: 600, duration: 200 },
  tap: { frequency: 400, duration: 100 },
  levelUp: { frequency: 1000, duration: 600 },
  error: { frequency: 200, duration: 300 },
} as const;

type SoundType = keyof typeof SOUND_CONFIG;

// Haptic patterns for native (replaces audio)
const HAPTIC_MAP: Record<SoundType, () => Promise<void>> = {
  fanfare: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  tap: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  levelUp: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
};

export function useSounds() {
  const playTone = useCallback(async (type: SoundType) => {
    try {
      // On web, use Web Audio API
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.AudioContext) {
        const config = SOUND_CONFIG[type];
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.frequency.value = config.frequency;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + config.duration / 1000);

        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + config.duration / 1000);

        // Achievement fanfare: play a chord
        if (type === 'fanfare' || type === 'levelUp') {
          const osc2 = audioCtx.createOscillator();
          const gain2 = audioCtx.createGain();
          osc2.connect(gain2);
          gain2.connect(audioCtx.destination);
          osc2.frequency.value = config.frequency * 1.25;
          osc2.type = 'sine';
          gain2.gain.setValueAtTime(0.2, audioCtx.currentTime);
          gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + config.duration / 1000);
          osc2.start(audioCtx.currentTime + 0.05);
          osc2.stop(audioCtx.currentTime + config.duration / 1000);

          const osc3 = audioCtx.createOscillator();
          const gain3 = audioCtx.createGain();
          osc3.connect(gain3);
          gain3.connect(audioCtx.destination);
          osc3.frequency.value = config.frequency * 1.5;
          osc3.type = 'sine';
          gain3.gain.setValueAtTime(0.15, audioCtx.currentTime);
          gain3.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + config.duration / 1000);
          osc3.start(audioCtx.currentTime + 0.1);
          osc3.stop(audioCtx.currentTime + config.duration / 1000);
        }
        return;
      }

      // On native, use haptic feedback instead of audio
      await HAPTIC_MAP[type]();
    } catch (e) {
      // Silently fail — sounds/haptics are non-critical
      console.debug('Feedback failed:', e);
    }
  }, []);

  const playFanfare = useCallback(() => playTone('fanfare'), [playTone]);
  const playSuccess = useCallback(() => playTone('success'), [playTone]);
  const playTap = useCallback(() => playTone('tap'), [playTone]);
  const playLevelUp = useCallback(() => playTone('levelUp'), [playTone]);
  const playError = useCallback(() => playTone('error'), [playTone]);

  return { playFanfare, playSuccess, playTap, playLevelUp, playError };
}
