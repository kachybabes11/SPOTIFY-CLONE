import { useEffect, useState } from 'react';
import { ArrowLeft, Disc3, Music2, Pause, Play } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import SaveToLibraryButton from '@/components/SaveToLibraryButton';
import SignInOAuthButtons from '@/components/SignInOAuthButtons';
import Topbar from '@/components/Topbar';
import type { Song } from '@/types';
import { useMusicStore } from '@/stores/useMusicStore';
import { usePlayerStore } from '@/stores/usePlayerStore';

const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
};

const AlbumPage = () => {
    const { albumId } = useParams();
    const { isLoaded, isSignedIn } = useAuth();
    const [loadError, setLoadError] = useState<{ albumId: string; message: string } | null>(null);
    const currentAlbum = useMusicStore((state) => state.currentAlbum);
    const isAlbumLoading = useMusicStore((state) => state.isAlbumLoading);
    const fetchAlbumById = useMusicStore((state) => state.fetchAlbumById);
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const playSong = usePlayerStore((state) => state.playSong);

    useEffect(() => {
        if (!albumId || !isLoaded || !isSignedIn) return;
        let cancelled = false;
        void fetchAlbumById(albumId)
            .then(() => {
                if (!cancelled) setLoadError(null);
            })
            .catch(() => {
                if (!cancelled) {
                    setLoadError({ albumId, message: 'We could not find this album. It may have been removed.' });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [albumId, fetchAlbumById, isLoaded, isSignedIn]);

    const album = currentAlbum?._id === albumId ? currentAlbum : null;
    const tracks: Song[] = album?.songs.filter((song): song is Song => typeof song !== 'string') ?? [];
    const albumDuration = tracks.reduce((total, song) => total + song.duration, 0);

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
                        Loading album...
                    </div>
                ) : !isSignedIn ? (
                    <div className="rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-emerald-200">
                            <Music2 className="size-5" />
                        </div>
                        <h1 className="font-medium">Sign in to explore this album</h1>
                        <p className="mt-2 text-sm text-zinc-500">Your saved music is tied to your account.</p>
                        <div className="mt-5 flex justify-center [&_button]:h-10 [&_button]:rounded-full [&_button]:px-5 [&_button]:text-sm">
                            <SignInOAuthButtons />
                        </div>
                    </div>
                ) : isAlbumLoading && !album ? (
                    <div className="flex min-h-72 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                        <Disc3 className="mr-3 size-5 animate-spin text-emerald-300" />
                        Loading album...
                    </div>
                ) : loadError && loadError.albumId === albumId ? (
                    <div role="alert" className="rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-6 py-12 text-center text-sm text-zinc-300">
                        {loadError.message}
                    </div>
                ) : album ? (
                    <>
                        <section className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-[linear-gradient(115deg,#171c19,#101411_58%,#11261d)] p-5 sm:p-8 lg:flex lg:items-end lg:gap-9 lg:p-10">
                            <div className="pointer-events-none absolute -right-12 -top-32 size-96 rounded-full bg-emerald-300/[0.08] blur-3xl" />
                            <img
                                src={album.imageUrl}
                                alt={`${album.title} album cover`}
                                className="relative aspect-square w-full max-w-52 rounded-2xl object-cover shadow-2xl shadow-black/40 sm:max-w-64 lg:w-64"
                            />
                            <div className="relative mt-6 min-w-0 lg:mt-0 lg:flex-1">
                                <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/80">Album</p>
                                <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">{album.title}</h1>
                                <p className="mt-3 text-zinc-300">{album.artist}</p>
                                <p className="mt-2 text-sm text-zinc-500">
                                    {album.releaseYear}
                                    <span className="mx-2 text-zinc-700">·</span>
                                    {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
                                    {albumDuration > 0 && (
                                        <>
                                            <span className="mx-2 text-zinc-700">·</span>
                                            {Math.floor(albumDuration / 60)} min
                                        </>
                                    )}
                                </p>
                                <div className="mt-6">
                                    <div className="flex items-center gap-3">
                                        {tracks[0] && (
                                            <button
                                                type="button"
                                                aria-label={`Play ${album.title}`}
                                                onClick={() => void playSong(tracks[0], tracks)}
                                                className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-300 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-200"
                                            >
                                                <Play className="size-4 fill-current" />
                                                Play album
                                            </button>
                                        )}
                                        <SaveToLibraryButton itemId={album._id} itemType="album" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="pt-9">
                            <div className="mb-3 flex items-center gap-3 px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600">
                                <span className="w-8 text-center">#</span>
                                <span className="flex-1">Title</span>
                                <span className="hidden sm:block">Save</span>
                                <span className="pr-1"><Disc3 className="size-4" /></span>
                            </div>
                            {tracks.length ? (
                                <ol className="divide-y divide-white/[0.05]">
                                    {tracks.map((song, index) => (
                                        <li key={song._id} className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[0.04]">
                                            <span className="w-8 shrink-0 text-center text-sm tabular-nums text-zinc-600 group-hover:text-emerald-300">
                                                {currentSong?._id === song._id && isPlaying
                                                    ? <Pause className="mx-auto size-4 text-emerald-300" />
                                                    : String(index + 1).padStart(2, '0')}
                                            </span>
                                            <img src={song.imageUrl || album.imageUrl} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                                            <Link to={`/songs/${song._id}`} className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-zinc-100 transition group-hover:text-emerald-200">{song.title}</span>
                                                <span className="mt-1 block truncate text-xs text-zinc-500">{song.artist}</span>
                                            </Link>
                                            <button
                                                type="button"
                                                aria-label={`${currentSong?._id === song._id && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
                                                onClick={() => void playSong(song, tracks)}
                                                className="grid size-9 shrink-0 place-items-center rounded-full text-zinc-400 transition hover:bg-white/[0.07] hover:text-emerald-200"
                                            >
                                                {currentSong?._id === song._id && isPlaying
                                                    ? <Pause className="size-4 fill-current" />
                                                    : <Play className="ml-0.5 size-4 fill-current" />}
                                            </button>
                                            <SaveToLibraryButton itemId={song._id} itemType="song" />
                                            <span className="w-12 shrink-0 text-right text-xs tabular-nums text-zinc-500">
                                                {formatDuration(song.duration)}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            ) : (
                                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
                                    <Music2 className="mx-auto mb-3 size-5 text-zinc-500" />
                                    <p className="text-sm text-zinc-400">There are no tracks on this album yet.</p>
                                </div>
                            )}
                        </section>
                    </>
                ) : null}
            </main>
        </div>
    );
};

export default AlbumPage;
