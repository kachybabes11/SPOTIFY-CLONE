import { useAuth } from '@clerk/react';
import { ArrowRight, Disc3, Music2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMusicStore } from '@/stores/useMusicStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import type { Song } from '@/types';
import { collectionDetails, getCollectionFetcher, type CollectionKind } from './collectionDetails';
import SongCard from './SongCard';

const HomeMusicSection = ({ collection }: { collection: CollectionKind }) => {
    const { isLoaded, isSignedIn, getToken } = useAuth();
    const details = collectionDetails[collection];
    const Icon = details.icon;
    const songs = useMusicStore((state) => state[details.songsKey]);
    const isLoading = useMusicStore((state) => state.collectionLoading[collection]);
    const fetchSongs = useMusicStore(getCollectionFetcher(collection));
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const playSong = usePlayerStore((state) => state.playSong);
    const [retryCount, setRetryCount] = useState(0);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;
        let cancelled = false;
        void getToken()
            .then((token) => {
                if (!token) throw new Error('Your sign-in session has expired. Please sign in again.');
                return fetchSongs(token);
            })
            .then(() => {
                if (!cancelled) setLoadError(null);
            })
            .catch((error: unknown) => {
                console.error(`Error loading ${details.title.toLowerCase()} songs:`, error);
                if (!cancelled) {
                    setLoadError(`${details.title} could not be loaded. Please try again.`);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [details.title, fetchSongs, getToken, isLoaded, isSignedIn, retryCount]);

    return (
        <section className="pt-9 sm:pt-11" aria-labelledby={`home-${collection}-heading`}>
            <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">
                        <Icon className="size-3.5 text-emerald-300/80" />
                        {details.tag}
                    </p>
                    <h2 id={`home-${collection}-heading`} className="text-2xl font-semibold tracking-tight">{details.title}</h2>
                    <p className="mt-1 text-sm text-zinc-500">{details.description}</p>
                </div>
                <Link
                    to={`/${collection}`}
                    className="inline-flex shrink-0 items-center gap-1.5 pb-1 text-xs font-medium text-zinc-400 transition hover:text-emerald-200"
                >
                    See all
                    <ArrowRight className="size-3.5" />
                </Link>
            </div>

            {!isLoaded || (isSignedIn && isLoading) ? (
                <div role="status" aria-label={`Loading ${details.title}`} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {[0, 1, 2, 3].map((item) => (
                        <div key={item} className="animate-pulse rounded-2xl border border-white/[0.05] bg-[#111512] p-2.5 sm:p-3">
                            <div className="aspect-square rounded-xl bg-white/[0.05]" />
                            <div className="mt-3 h-3 w-3/4 rounded bg-white/[0.07]" />
                            <div className="mt-2 h-2.5 w-1/2 rounded bg-white/[0.04]" />
                        </div>
                    ))}
                </div>
            ) : !isSignedIn ? (
                <div className="flex items-center gap-2 border-t border-white/[0.06] py-3 text-xs text-zinc-500">
                    <Music2 className="size-4 shrink-0 text-zinc-600" />
                    Sign in to play this mix
                </div>
            ) : loadError ? (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-5 py-4">
                    <span className="text-sm text-zinc-300">{loadError}</span>
                    <button
                        type="button"
                        onClick={() => setRetryCount((count) => count + 1)}
                        className="text-sm font-medium text-emerald-200 transition hover:text-emerald-100"
                    >
                        Try again
                    </button>
                </div>
            ) : songs.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {songs.slice(0, 4).map((song: Song, index: number) => (
                        <SongCard
                            key={song._id}
                            song={song}
                            index={index}
                            currentSong={currentSong}
                            isPlaying={isPlaying}
                            onPlay={(selectedSong) => void playSong(selectedSong, songs.slice(0, 4))}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-6 text-sm text-zinc-500">
                    <Disc3 className="size-4 shrink-0 text-zinc-600" />
                    No tracks in this collection yet.
                </div>
            )}
        </section>
    );
};

export default HomeMusicSection;
