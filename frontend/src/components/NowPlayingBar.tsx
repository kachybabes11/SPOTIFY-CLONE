import { Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { usePlayerStore } from '@/stores/usePlayerStore';

const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
};

const NowPlayingBar = () => {
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const playbackError = usePlayerStore((state) => state.playbackError);
    const currentTime = usePlayerStore((state) => state.currentTime);
    const duration = usePlayerStore((state) => state.duration);
    const playPrevious = usePlayerStore((state) => state.playPrevious);
    const playNext = usePlayerStore((state) => state.playNext);
    const togglePlayback = usePlayerStore((state) => state.togglePlayback);
    const seekTo = usePlayerStore((state) => state.seekTo);

    if (!currentSong) return null;

    return (
        <div className="fixed inset-x-3 bottom-3 z-20 rounded-2xl border border-white/[0.08] bg-[#101311]/95 px-4 pb-4 pt-3 shadow-[0_-12px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl md:left-[272px] sm:px-8 xl:right-[284px]">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-4 sm:gap-6">
                {playbackError && <p role="alert" className="w-full text-xs text-red-300">{playbackError}</p>}
                <div className="flex min-w-0 flex-1 items-center gap-3 sm:min-w-[190px] sm:flex-none">
                    <img src={currentSong.imageUrl} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">{currentSong.title}</p>
                        <p className="truncate text-xs text-zinc-500">{currentSong.artist}</p>
                    </div>
                </div>
                <div className="order-3 flex w-full items-center gap-3 sm:order-none sm:flex-1">
                    <span className="w-9 text-right text-[10px] tabular-nums text-zinc-500">{formatTime(currentTime)}</span>
                    <input
                        aria-label="Seek through track"
                        type="range"
                        min={0}
                        max={duration || 1}
                        value={Math.min(currentTime, duration || 1)}
                        onChange={(event) => seekTo(Number(event.target.value))}
                        className="h-1 min-w-0 flex-1 cursor-pointer accent-emerald-300"
                    />
                    <span className="w-9 text-[10px] tabular-nums text-zinc-500">{formatTime(duration)}</span>
                </div>
                <div className="ml-auto flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Previous track"
                        onClick={playPrevious}
                        className="grid size-9 place-items-center rounded-full text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                        <SkipBack className="size-4 fill-current" />
                    </button>
                    <button
                        type="button"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                        onClick={() => void togglePlayback()}
                        className="grid size-10 place-items-center rounded-full bg-emerald-300 text-zinc-950 transition hover:scale-105 hover:bg-emerald-200"
                    >
                        {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
                    </button>
                    <button
                        type="button"
                        aria-label="Next track"
                        onClick={playNext}
                        className="grid size-9 place-items-center rounded-full text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                        <SkipForward className="size-4 fill-current" />
                    </button>
                    <Volume2 className="ml-1 hidden size-4 text-zinc-500 sm:block" />
                </div>
            </div>
        </div>
    );
};

export default NowPlayingBar;
