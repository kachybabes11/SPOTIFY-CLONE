import { Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import SaveToLibraryButton from '@/components/SaveToLibraryButton';
import type { Song } from '@/types';

type SongCardProps = {
    song: Song;
    index: number;
    currentSong: Song | null;
    isPlaying: boolean;
    onPlay: (song: Song) => void;
    className?: string;
};

const SongCard = ({ song, index, currentSong, isPlaying, onPlay, className }: SongCardProps) => (
    <article className={`group rounded-2xl border border-white/[0.05] bg-[#111512] p-2.5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300/20 hover:bg-[#171c18] sm:p-3 ${className ?? ''}`}>
        <button
            type="button"
            aria-label={`${currentSong?._id === song._id && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
            onClick={() => onPlay(song)}
            className="relative block aspect-square w-full overflow-hidden rounded-xl bg-zinc-800 text-left"
        >
            <img src={song.imageUrl} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70" />
            <span className="absolute bottom-3 right-3 grid size-11 translate-y-2 place-items-center rounded-full bg-emerald-300 text-zinc-950 opacity-0 shadow-xl shadow-black/30 transition group-hover:translate-y-0 group-hover:opacity-100">
                {currentSong?._id === song._id && isPlaying
                    ? <Pause className="size-5 fill-current" />
                    : <Play className="ml-0.5 size-5 fill-current" />}
            </span>
            <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/35 px-2 py-1 text-[10px] font-medium text-white/80 backdrop-blur">
                {String(index + 1).padStart(2, '0')}
            </span>
        </button>
        <div className="flex items-start justify-between gap-2 px-1 pb-1 pt-3">
            <div className="min-w-0">
                <Link to={`/songs/${song._id}`} className="block truncate text-sm font-medium text-zinc-100 transition hover:text-emerald-200">{song.title}</Link>
                <p className="mt-1 truncate text-xs text-zinc-500">{song.artist}</p>
            </div>
            <SaveToLibraryButton itemId={song._id} itemType="song" />
        </div>
    </article>
);

export default SongCard;
