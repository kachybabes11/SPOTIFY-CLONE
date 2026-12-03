import { useEffect, useState } from 'react';
import { ArrowLeft, Music2, Pause, Play } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import SaveToLibraryButton from '@/components/SaveToLibraryButton';
import SignInOAuthButtons from '@/components/SignInOAuthButtons';
import Topbar from '@/components/Topbar';
import { useMusicStore } from '@/stores/useMusicStore';
import { usePlayerStore } from '@/stores/usePlayerStore';

const SongPage = () => {
    const { songId } = useParams();
    const { isLoaded, isSignedIn } = useAuth();
    const [loadError, setLoadError] = useState<{ songId: string; message: string } | null>(null);
    const currentSong = useMusicStore((state) => state.currentSong);
    const isSongLoading = useMusicStore((state) => state.isSongLoading);
    const fetchSongById = useMusicStore((state) => state.fetchSongById);
    const playerCurrentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const playSong = usePlayerStore((state) => state.playSong);

    useEffect(() => {
        if (!songId || !isLoaded || !isSignedIn) return;
        let cancelled = false;
        void fetchSongById(songId)
            .then(() => {
                if (!cancelled) setLoadError(null);
            })
            .catch(() => {
                if (!cancelled) {
                    setLoadError({ songId, message: 'We could not find this track. It may have been removed.' });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [fetchSongById, isLoaded, isSignedIn, songId]);

    const song = currentSong?._id === songId ? currentSong : null;

    return (
        <div className="min-h-full pb-12 text-white">
            <Topbar />
            <main className="mx-auto max-w-[1320px] px-5 py-7 sm:px-8 lg:px-10">
                <Link
                    to="/discover"
                    className="mb-7 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
                >
                    <ArrowLeft className="size-4" />
                    Back to discover
                </Link>
                {!isLoaded ? (
                    <div className="flex min-h-72 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                        Loading track...
                    </div>
                ) : !isSignedIn ? (
                    <div className="rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-emerald-200">
                            <Music2 className="size-5" />
                        </div>
                        <h1 className="font-medium">Sign in to explore this track</h1>
                        <p className="mt-2 text-sm text-zinc-500">Your saved music is tied to your account.</p>
                        <div className="mt-5 flex justify-center [&_button]:h-10 [&_button]:rounded-full [&_button]:px-5 [&_button]:text-sm">
                            <SignInOAuthButtons />
                        </div>
                    </div>
                ) : isSongLoading && !song ? (
                    <div className="flex min-h-72 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                        Loading track...
                    </div>
                ) : loadError && loadError.songId === songId ? (
                    <div role="alert" className="rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-6 py-12 text-center text-sm text-zinc-300">
                        {loadError.message}
                    </div>
                ) : song ? (
                    <section className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-[linear-gradient(115deg,#171c19,#101411_58%,#11261d)] p-5 sm:p-8 lg:flex lg:items-center lg:gap-10 lg:p-10">
                        <div className="pointer-events-none absolute -right-12 -top-32 size-96 rounded-full bg-emerald-300/[0.08] blur-3xl" />
                        <img
                            src={song.imageUrl}
                            alt={`${song.title} cover`}
                            className="relative aspect-square w-full max-w-64 rounded-2xl object-cover shadow-2xl shadow-black/40"
                        />
                        <div className="relative mt-7 min-w-0 lg:mt-0">
                            <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/80">Track</p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">{song.title}</h1>
                            <p className="mt-3 text-lg text-zinc-300">{song.artist}</p>
                            {song.albumId && (
                                <Link to={`/albums/${song.albumId}`} className="mt-2 inline-block text-sm text-zinc-500 transition hover:text-emerald-200">
                                    View album
                                </Link>
                            )}
                            <div className="mt-7 flex items-center gap-3">
                                <button
                                    type="button"
                                    aria-label={`${playerCurrentSong?._id === song._id && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
                                    onClick={() => playSong(song, [song])}
                                    className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-300 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-200"
                                >
                                    {playerCurrentSong?._id === song._id && isPlaying
                                        ? <Pause className="size-4 fill-current" />
                                        : <Play className="size-4 fill-current" />}
                                    {playerCurrentSong?._id === song._id && isPlaying ? 'Pause' : 'Play'}
                                </button>
                                <SaveToLibraryButton itemId={song._id} itemType="song" />
                                <span className="text-sm text-zinc-400">Save to your library</span>
                            </div>
                        </div>
                    </section>
                ) : (
                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center text-sm text-zinc-400">
                        <Music2 className="mx-auto mb-3 size-5" />
                        Track unavailable.
                    </div>
                )}
            </main>
        </div>
    );
};

export default SongPage;
