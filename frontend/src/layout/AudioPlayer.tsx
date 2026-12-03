import { useEffect, useRef } from 'react';
import { usePlayerStore } from '@/stores/usePlayerStore';

const AudioPlayer = () => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const previousPlaybackVersion = useRef(0);
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const seekRequest = usePlayerStore((state) => state.seekRequest);
    const playbackVersion = usePlayerStore((state) => state.playbackVersion);
    const playNext = usePlayerStore((state) => state.playNext);
    const setIsPlaying = usePlayerStore((state) => state.setIsPlaying);
    const setPlaybackError = usePlayerStore((state) => state.setPlaybackError);
    const updateProgress = usePlayerStore((state) => state.updateProgress);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        if (!currentSong) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            previousPlaybackVersion.current = playbackVersion;
            return;
        }

        if (previousPlaybackVersion.current !== playbackVersion) {
            audio.src = currentSong.audioUrl;
            audio.load();
            previousPlaybackVersion.current = playbackVersion;
        }

        if (!isPlaying) {
            audio.pause();
            return;
        }

        let cancelled = false;
        void audio.play().catch((error: unknown) => {
            if (cancelled) return;
            console.error('Could not play this track:', error);
            setPlaybackError('This track could not be played. Try another song.');
            setIsPlaying(false);
        });

        return () => {
            cancelled = true;
        };
    }, [currentSong, isPlaying, playbackVersion, setIsPlaying, setPlaybackError]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || seekRequest.id === 0) return;

        const maximumTime = Number.isFinite(audio.duration) ? audio.duration : seekRequest.time;
        audio.currentTime = Math.max(0, Math.min(seekRequest.time, maximumTime));
    }, [seekRequest]);

    return (
        <audio
            ref={audioRef}
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onTimeUpdate={(event) => updateProgress(event.currentTarget.currentTime, event.currentTarget.duration)}
            onLoadedMetadata={(event) => updateProgress(event.currentTarget.currentTime, event.currentTarget.duration)}
            onDurationChange={(event) => updateProgress(event.currentTarget.currentTime, event.currentTarget.duration)}
            onEnded={playNext}
            onError={(event) => {
                if (!currentSong) return;
                console.error('Audio playback failed:', event.currentTarget.error);
                setPlaybackError('This track could not be played. Try another song.');
                setIsPlaying(false);
            }}
        />
    );
};

export default AudioPlayer;