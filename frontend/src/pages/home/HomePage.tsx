import { useAuth } from '@clerk/react';
import {
    AlertCircle,
    ArrowRight,
    Disc3,
    LoaderCircle,
    Music2,
    Pause,
    Play,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { axiosInstance } from '@/lib/axios';
import SaveToLibraryButton from '@/components/SaveToLibraryButton';
import { useMusicStore } from '@/stores/useMusicStore';
import { usePlayerStore } from '@/stores/usePlayerStore';
import type { Song } from '@/types';
import { Link } from 'react-router-dom';
import Topbar from '../../components/Topbar';
import HomeMusicSection from '@/components/skeleton/HomeMusicSection';

const HomePage = () => {
    const { getToken, isLoaded, isSignedIn } = useAuth();
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);
    const [albumRetryCount, setAlbumRetryCount] = useState(0);
    const [albumError, setAlbumError] = useState<string | null>(null);
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const playSong = usePlayerStore((state) => state.playSong);
    const albums = useMusicStore((state) => state.albums);
    const isAlbumsLoading = useMusicStore((state) => state.isAlbumsLoading);
    const fetchAlbums = useMusicStore((state) => state.fetchAlbums);
    const fetchSavedLibrary = useMusicStore((state) => state.fetchSavedLibrary);

    useEffect(() => {
        if (!isLoaded) return;
        if (!isSignedIn) return;

        void fetchAlbums()
            .then(() => setAlbumError(null))
            .catch((loadError: unknown) => {
                console.error('Error loading albums:', loadError);
                setAlbumError('Albums could not be loaded. Check your connection and try again.');
            });
        void fetchSavedLibrary().catch((loadError: unknown) => {
            console.error('Error loading saved library:', loadError);
        });
    }, [albumRetryCount, fetchAlbums, fetchSavedLibrary, isLoaded, isSignedIn]);

    useEffect(() => {
        if (!isLoaded) return;
        if (!isSignedIn) return;

        let cancelled = false;
        const loadSongs = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = await getToken();
                if (!token) throw new Error('Your sign-in session has expired. Please sign in again.');
                const response = await axiosInstance.get<Song[]>('/songs', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!cancelled) setSongs(response.data);
            } catch (loadError) {
                console.error('Error loading songs:', loadError);
                if (!cancelled) {
                    setError('We could not load your music. Check your connection and try again.');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void loadSongs();
        return () => {
            cancelled = true;
        };
    }, [getToken, isLoaded, isSignedIn, retryCount]);

    return (
        <div id="top" className="min-h-full pb-32 text-white">
            <Topbar />

            <main className="mx-auto max-w-[1320px] px-5 py-7 sm:px-8 lg:px-10">
                <section id="home" className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-[linear-gradient(115deg,#151c18_0%,#101411_58%,#10271d_100%)] px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
                    <div className="pointer-events-none absolute -right-16 -top-32 size-[26rem] rounded-full bg-emerald-400/[0.08] blur-3xl" />
                    <div className="relative z-10 max-w-xl">
                        <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/80">
                            Your listening space
                        </p>
                        <h1 className="max-w-lg text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
                            Your soundtrack starts here.
                        </h1>
                        <p className="mt-4 max-w-md text-sm leading-6 text-zinc-400 sm:text-base">
                            Pick a favorite, explore a new album, or see what’s waiting on Discover.
                        </p>
                        <Link
                            to="/discover"
                            className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-emerald-300 px-5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-200"
                        >
                            Find something new
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                    <div aria-hidden="true" className="pointer-events-none absolute -right-6 top-1/2 hidden aspect-square w-[42%] -translate-y-1/2 items-center justify-center sm:flex">
                        <div className="relative aspect-square w-[78%] rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_30%,#27362c,#101311_68%)] shadow-2xl shadow-black/30">
                            <div className="absolute inset-[12%] rounded-full border border-white/[0.07]" />
                            <div className="absolute inset-[24%] rounded-full border border-white/[0.07]" />
                            <div className="absolute inset-[36%] rounded-full border border-white/[0.07]" />
                            <div className="absolute inset-[43%] rounded-full bg-emerald-300 shadow-[0_0_50px_rgba(110,231,183,0.18)]" />
                        </div>
                    </div>
                </section>

                {isSignedIn && (
                    <>
                        <HomeMusicSection collection="made-for-you" />
                        <HomeMusicSection collection="trending" />
                        <HomeMusicSection collection="featured" />
                    </>
                )}

                {isSignedIn && (
                    <section id="albums" className="scroll-mt-24 pt-9 sm:pt-11">
                        <div className="mb-4 flex items-end justify-between gap-4">
                            <div>
                                <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
                                    Full records
                                </p>
                                <h2 className="text-2xl font-semibold tracking-tight">Albums</h2>
                            </div>
                            <Link to="/library" className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-emerald-200">
                                Your library
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>
                        {albumError ? (
                            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-5 py-4">
                                <span className="text-sm text-zinc-300">{albumError}</span>
                                <button type="button" onClick={() => setAlbumRetryCount((count) => count + 1)} className="text-sm font-medium text-emerald-200 hover:text-emerald-100">
                                    Try again
                                </button>
                            </div>
                        ) : isAlbumsLoading ? (
                            <div className="flex min-h-36 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-500">
                                <LoaderCircle className="mr-2 size-4 animate-spin text-emerald-300" />
                                Loading albums...
                            </div>
                        ) : albums.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
                                {albums.map((album) => (
                                    <article key={album._id} className="group relative rounded-2xl border border-white/[0.05] bg-[#111512] p-2.5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300/20 hover:bg-[#171c18] sm:p-3">
                                        <Link to={`/albums/${album._id}`} aria-label={`Open ${album.title} by ${album.artist}`}>
                                            <div className="overflow-hidden rounded-xl bg-zinc-800">
                                                <img
                                                    src={album.imageUrl}
                                                    alt={`${album.title} album cover`}
                                                    loading="lazy"
                                                    className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            </div>
                                        </Link>
                                        <div className="flex items-start gap-2 px-1 pb-1 pt-3">
                                            <div className="min-w-0 flex-1">
                                                <Link to={`/albums/${album._id}`} className="block truncate text-sm font-medium text-zinc-100 transition hover:text-emerald-200">
                                                    {album.title}
                                                </Link>
                                                <p className="mt-1 truncate text-xs text-zinc-500">{album.artist} · {album.releaseYear}</p>
                                            </div>
                                            <SaveToLibraryButton itemId={album._id} itemType="album" />
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-6 text-sm text-zinc-500">
                                <Disc3 className="size-4 shrink-0 text-zinc-600" />
                                Albums will appear here when they’re added.
                            </div>
                        )}
                    </section>
                )}

                {isSignedIn && (
                <section id="your-music" className="scroll-mt-24 pt-10 sm:pt-12">
                    <div className="mb-5 flex items-end justify-between gap-4">
                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
                                The collection
                            </p>
                            <h2 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
                                Choose a track
                            </h2>
                        </div>
                        {isSignedIn && !loading && !error && songs.length > 0 && (
                            <span className="hidden text-sm text-zinc-500 sm:block">
                                {songs.length} {songs.length === 1 ? 'track' : 'tracks'}
                            </span>
                        )}
                    </div>

                    {!isLoaded || (isSignedIn && loading) ? (
                        <div className="flex min-h-52 items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                            <LoaderCircle className="size-5 animate-spin text-emerald-300" />
                            Loading your music...
                        </div>
                    ) : !isSignedIn ? (
                        <div className="rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-emerald-200">
                                <Music2 className="size-5" />
                            </div>
                            <h3 className="font-medium">The collection is ready when you are</h3>
                            <p className="mt-2 text-sm text-zinc-500">Sign in to browse and play tracks.</p>
                        </div>
                    ) : error ? (
                        <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-6 py-10 text-center">
                            <AlertCircle className="size-6 text-red-300" />
                            <p className="text-sm text-zinc-300">{error}</p>
                            <button
                                type="button"
                                className="rounded-full border border-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/[0.06]"
                                onClick={() => setRetryCount((count) => count + 1)}
                            >
                                Try again
                            </button>
                        </div>
                    ) : songs.length === 0 ? (
                        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
                            <p className="font-medium">Your library is taking a breather</p>
                            <p className="mt-2 text-sm text-zinc-500">
                                New music will show up here when it is added.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
                            {songs.map((song, index) => (
                                <article
                                    key={song._id}
                                    className="group rounded-2xl border border-white/[0.05] bg-[#111512] p-2.5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300/20 hover:bg-[#171c18] sm:p-3"
                                >
                                    <button
                                        type="button"
                                        aria-label={`${currentSong?._id === song._id && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
                                        onClick={() => void playSong(song, songs)}
                                        className="relative block aspect-square w-full overflow-hidden rounded-xl bg-zinc-800 text-left"
                                    >
                                        <img
                                            src={song.imageUrl}
                                            alt=""
                                            loading="lazy"
                                            className="size-full object-cover transition duration-500 group-hover:scale-105"
                                        />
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
                            ))}
                        </div>
                    )}
                </section>
                )}

            </main>

        </div>
    );
};

export default HomePage;
