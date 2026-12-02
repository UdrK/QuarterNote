import { useSyncExternalStore } from 'react';
import type { Track, PlaybackRate, RepeatMode } from '@quarter-note/shared';

export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

const audio = new Audio();

const EQ_CHARS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
let audioCtx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let freqData: Uint8Array<ArrayBuffer> | null = null;
let analyserFailed = false;

function shouldEnableAnalyser(): boolean {
  if (typeof window === 'undefined') return false;
  const isNarrow = window.matchMedia('(max-width: 639px)').matches;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  return !isNarrow && !isCoarse;
}

function ensureAnalyser(): void {
  if (analyser || analyserFailed || !shouldEnableAnalyser()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      analyserFailed = true;
      return;
    }
    audioCtx = new AudioCtx();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.minDecibels = -75;
    analyser.maxDecibels = -12;
    analyser.smoothingTimeConstant = 0.55;

    const source = audioCtx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
  } catch (err) {
    console.warn('Web Audio analyser unavailable, using fallback EQ:', err);
    analyserFailed = true;
    analyser = null;
    audioCtx = null;
    freqData = null;
  }
}

function resumeAudioContext(): void {
  ensureAnalyser();
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

const EQ_BANDS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 5],
  [5, 7],
  [7, 10],
  [10, 14],
  [14, 20],
  [20, 28],
  [28, 40],
  [40, 56],
  [56, 78],
];

/**
 * Returns a fixed-width 12-char real-time ASCII spectrum string from the Web Audio
 * AnalyserNode, or null when unavailable.
 */
export function getEqSpectrumString(): string | null {
  if (!analyser || !freqData || !audioCtx || audioCtx.state !== 'running') {
    return null;
  }
  analyser.getByteFrequencyData(freqData);
  let out = '';
  for (const [start, end] of EQ_BANDS) {
    let sum = 0;
    const limit = Math.min(end, freqData.length);
    const count = Math.max(1, limit - start);
    for (let b = start; b < limit; b++) {
      sum += freqData[b];
    }
    const normalized = Math.pow(sum / count / 255, 1.35);
    const level = Math.min(EQ_CHARS.length - 1, Math.floor(normalized * EQ_CHARS.length));
    out += EQ_CHARS[level];
  }
  return out;
}

export interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: PlaybackRate;
  volume: number;
  isMuted: boolean;
  repeatMode: RepeatMode;
  shuffle: boolean;
  queue: Track[];
  queueIndex: number;
  isQueueOpen: boolean;
  isLoading: boolean;
}

const savedVolume = parseFloat(localStorage.getItem('qn_volume') || '0.8');
const savedRate = parseFloat(localStorage.getItem('qn_rate') || '1.0') as PlaybackRate;
const savedRepeat = (localStorage.getItem('qn_repeat') || 'off') as RepeatMode;

let state: PlayerState = {
  currentTrack: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  playbackRate: savedRate || 1.0,
  volume: isNaN(savedVolume) ? 0.8 : savedVolume,
  isMuted: false,
  repeatMode: savedRepeat,
  shuffle: false,
  queue: [],
  queueIndex: -1,
  isQueueOpen: false,
  isLoading: false,
};

const listeners = new Set<() => void>();

function updateState(patch: Partial<PlayerState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

export function getPlayerState(): PlayerState {
  return state;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePlayerState(): PlayerState {
  return useSyncExternalStore(subscribe, getPlayerState, getPlayerState);
}

audio.volume = state.volume;
audio.playbackRate = state.playbackRate;

audio.addEventListener('timeupdate', () => {
  updateState({ currentTime: audio.currentTime });
});

audio.addEventListener('loadedmetadata', () => {
  audio.playbackRate = state.playbackRate;
  updateState({ duration: audio.duration, isLoading: false });
});

audio.addEventListener('play', () => {
  updateState({ isPlaying: true });
});

audio.addEventListener('pause', () => {
  updateState({ isPlaying: false });
});

audio.addEventListener('waiting', () => {
  updateState({ isLoading: true });
});

audio.addEventListener('playing', () => {
  updateState({ isLoading: false, isPlaying: true });
});

audio.addEventListener('ended', () => {
  if (state.repeatMode === 'one') {
    audio.currentTime = 0;
    audio.play().catch(console.error);
  } else {
    playerActions.next(true);
  }
});

audio.addEventListener('error', (e) => {
  console.error('Audio playback error:', e);
  updateState({ isLoading: false, isPlaying: false });
});

export const playerActions = {
  playTrack(track: Track, newQueue?: Track[]) {
    let nextQueue = state.queue;
    let nextIndex = state.queueIndex;

    if (newQueue && newQueue.length > 0) {
      nextQueue = [...newQueue];
      nextIndex = nextQueue.findIndex((t) => t.id === track.id);
    } else if (state.queue.length === 0 || !state.queue.some((t) => t.id === track.id)) {
      nextQueue = [track];
      nextIndex = 0;
    } else {
      nextIndex = state.queue.findIndex((t) => t.id === track.id);
    }

    updateState({
      currentTrack: track,
      queue: nextQueue,
      queueIndex: nextIndex,
      isLoading: true,
    });

    audio.src = `/api/stream/${track.id}`;
    audio.playbackRate = state.playbackRate;
    resumeAudioContext();
    audio.play().catch((err) => {
      console.warn('Autoplay prevented or failed:', err);
      updateState({ isLoading: false });
    });
  },

  togglePlay() {
    if (!state.currentTrack && state.queue.length > 0) {
      this.playTrack(state.queue[0]);
      return;
    }
    if (state.isPlaying) {
      audio.pause();
    } else {
      resumeAudioContext();
      audio.play().catch(console.error);
    }
  },

  next(fromAutoEnd = false) {
    if (state.queue.length === 0) return;

    if (state.shuffle) {
      const nextIdx = Math.floor(Math.random() * state.queue.length);
      updateState({ queueIndex: nextIdx });
      this.playTrack(state.queue[nextIdx]);
      return;
    }

    if (state.queueIndex < state.queue.length - 1) {
      const nextIdx = state.queueIndex + 1;
      updateState({ queueIndex: nextIdx });
      this.playTrack(state.queue[nextIdx]);
    } else if (state.repeatMode === 'all' || !fromAutoEnd) {
      updateState({ queueIndex: 0 });
      this.playTrack(state.queue[0]);
    } else {
      updateState({ isPlaying: false });
    }
  },

  prev() {
    if (state.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    if (state.queueIndex > 0) {
      const prevIdx = state.queueIndex - 1;
      updateState({ queueIndex: prevIdx });
      this.playTrack(state.queue[prevIdx]);
    } else if (state.queue.length > 0) {
      const lastIdx = state.queue.length - 1;
      updateState({ queueIndex: lastIdx });
      this.playTrack(state.queue[lastIdx]);
    }
  },

  seek(seconds: number) {
    audio.currentTime = seconds;
    updateState({ currentTime: seconds });
  },

  setRate(rate: PlaybackRate) {
    audio.playbackRate = rate;
    localStorage.setItem('qn_rate', String(rate));
    updateState({ playbackRate: rate });
  },

  setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    audio.volume = clamped;
    localStorage.setItem('qn_volume', String(clamped));
    updateState({ volume: clamped, isMuted: clamped === 0 });
  },

  toggleMute() {
    if (state.isMuted) {
      audio.volume = state.volume || 0.5;
      updateState({ isMuted: false });
    } else {
      audio.volume = 0;
      updateState({ isMuted: true });
    }
  },

  toggleRepeat() {
    const next: RepeatMode =
      state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off';
    localStorage.setItem('qn_repeat', next);
    updateState({ repeatMode: next });
  },

  toggleShuffle() {
    updateState({ shuffle: !state.shuffle });
  },

  toggleQueue(open?: boolean) {
    updateState({ isQueueOpen: open !== undefined ? open : !state.isQueueOpen });
  },

  addToQueue(track: Track) {
    updateState({ queue: [...state.queue, track] });
  },

  playNext(track: Track) {
    const nextQueue = [...state.queue];
    if (state.queueIndex >= 0) {
      nextQueue.splice(state.queueIndex + 1, 0, track);
    } else {
      nextQueue.push(track);
    }
    updateState({ queue: nextQueue });
  },

  removeFromQueue(index: number) {
    if (index === state.queueIndex) {
      this.next();
    }
    const nextQueue = [...state.queue];
    nextQueue.splice(index, 1);
    const nextIndex = index < state.queueIndex ? state.queueIndex - 1 : state.queueIndex;
    updateState({ queue: nextQueue, queueIndex: nextIndex });
  },

  clearQueue() {
    const current = state.currentTrack;
    if (current) {
      updateState({ queue: [current], queueIndex: 0 });
    } else {
      updateState({ queue: [], queueIndex: -1 });
    }
  },

  moveQueueItem(fromIndex: number, toIndex: number) {
    if (
      fromIndex < 0 ||
      fromIndex >= state.queue.length ||
      toIndex < 0 ||
      toIndex >= state.queue.length
    ) {
      return;
    }
    const nextQueue = [...state.queue];
    const [item] = nextQueue.splice(fromIndex, 1);
    nextQueue.splice(toIndex, 0, item);

    let nextIndex = state.queueIndex;
    if (fromIndex === state.queueIndex) {
      nextIndex = toIndex;
    } else if (fromIndex < state.queueIndex && toIndex >= state.queueIndex) {
      nextIndex--;
    } else if (fromIndex > state.queueIndex && toIndex <= state.queueIndex) {
      nextIndex++;
    }
    updateState({ queue: nextQueue, queueIndex: nextIndex });
  },

  jumpToQueueIndex(index: number) {
    if (index >= 0 && index < state.queue.length) {
      updateState({ queueIndex: index });
      this.playTrack(state.queue[index]);
    }
  },
};
