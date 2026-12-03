import { create } from 'zustand';
import type { Song } from '@/types';

interface PlayerStore {
    currentSong: Song | null;
    isPlaying: boolean;
    queue: Song[];
    currentIndex: number;
    playbackError: string | null;
    currentTime: number;
    duration: number;
    seekRequest: { id: number; time: number };
    playbackVersion: number;
    playSong: (song: Song, queue?: Song[]) => void;
    togglePlayback: () => void;
    playNext: () => void;
    playPrevious: () => void;
    seekTo: (seconds: number) => void;
    setIsPlaying: (isPlaying: boolean) => void;
    setPlaybackError: (error: string | null) => void;
    updateProgress: (currentTime: number, duration: number) => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => {
    const playAdjacentSong = (direction: -1 | 1) => {
        const { queue, currentSong } = get();
        if (queue.length === 0) return;

        const currentIndex = queue.findIndex((song) => song._id === currentSong?._id);
        const nextIndex = currentIndex < 0
            ? (direction === 1 ? 0 : queue.length - 1)
            : (currentIndex + direction + queue.length) % queue.length;

        set({
            currentSong: queue[nextIndex],
            currentIndex: nextIndex,
            isPlaying: true,
            playbackError: null,
            currentTime: 0,
            duration: 0,
            seekRequest: { id: get().seekRequest.id + 1, time: 0 },
            playbackVersion: get().playbackVersion + 1,
        });
    };

    return {
        currentSong: null,
        isPlaying: false,
        queue: [],
        currentIndex: -1,
        playbackError: null,
        currentTime: 0,
        duration: 0,
        seekRequest: { id: 0, time: 0 },
        playbackVersion: 0,

        playSong: (song, requestedQueue = [song]) => {
            const queue = requestedQueue.length > 0 ? requestedQueue : [song];
            const currentIndex = queue.findIndex((queuedSong) => queuedSong._id === song._id);
            const nextQueue = currentIndex < 0 ? [song, ...queue] : queue;
            const nextIndex = currentIndex < 0 ? 0 : currentIndex;

            if (get().currentSong?._id === song._id) {
                set({
                    queue: nextQueue,
                    currentIndex: nextIndex,
                    isPlaying: !get().isPlaying,
                    playbackError: null,
                });
                return;
            }

            const { seekRequest, playbackVersion } = get();
            set({
                currentSong: song,
                queue: nextQueue,
                currentIndex: nextIndex,
                isPlaying: true,
                playbackError: null,
                currentTime: 0,
                duration: 0,
                seekRequest: { id: seekRequest.id + 1, time: 0 },
                playbackVersion: playbackVersion + 1,
            });
        },
        togglePlayback: () => {
            const { currentSong, isPlaying } = get();
            if (currentSong) set({ isPlaying: !isPlaying, playbackError: null });
        },
        playNext: () => playAdjacentSong(1),
        playPrevious: () => playAdjacentSong(-1),
        seekTo: (seconds) => {
            if (!Number.isFinite(seconds)) return;
            const { currentSong, duration, seekRequest } = get();
            if (!currentSong) return;
            const time = Math.max(0, duration > 0 ? Math.min(seconds, duration) : seconds);
            set({ currentTime: time, seekRequest: { id: seekRequest.id + 1, time } });
        },
        setIsPlaying: (isPlaying) => set({ isPlaying }),
        setPlaybackError: (playbackError) => set({ playbackError }),
        updateProgress: (currentTime, duration) => {
            set({
                currentTime: Number.isFinite(currentTime) ? Math.max(0, currentTime) : 0,
                duration: Number.isFinite(duration) ? Math.max(0, duration) : 0,
            });
        },
    };
});