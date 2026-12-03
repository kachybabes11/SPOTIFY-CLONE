import { useAuth } from '@clerk/react';
import { AlertCircle, Disc3, Music2, Search as SearchIcon, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SignInOAuthButtons from '@/components/SignInOAuthButtons';
import SongGrid from '@/components/skeleton/SongGrid';
import Topbar from '@/components/Topbar';
import { axiosInstance } from '@/lib/axios';
import { useMusicStore } from '@/stores/useMusicStore';
import type { Album, Song } from '@/types';

type SearchFilter = 'all' | 'songs' | 'albums';

const SearchPage = () => {
    const { getToken, isLoaded, isSignedIn } = useAuth();
    const [searchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get('q') ?? '');
    const [filter, setFilter] = useState<SearchFilter>(() => {
        const type = searchParams.get('type');
        return type === 'songs' || type === 'albums' ? type : 'all';
    });
    const [songs, setSongs] = useState<Song[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);
    const albums = useMusicStore((state) => state.albums);
    const fetchAlbums = useMusicStore((state) => state.fetchAlbums);

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;
        let cancelled = false;
        const loadCatalog = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const token = await getToken();
                if (!token) throw new Error('Your sign-in session has expired. Please sign in again.');
                const [songResponse] = await Promise.all([
                    axiosInstance.get<Song[]>('/songs', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    fetchAlbums(),
                ]);
                if (!cancelled) setSongs(songResponse.data);
            } catch (loadError) {
                console.error('Error loading search catalog:', loadError);
                if (!cancelled) {
                    setError('Search could not load the music catalog. Check your connection and try again.');
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };
        void loadCatalog();
        return () => {
            cancelled = true;
        };
    }, [fetchAlbums, getToken, isLoaded, isSignedIn, retryCount]);

    const normalizedQuery = query.trim().toLowerCase();
    const matchingSongs = useMemo(
        () => songs.filter((song) => `${song.title} ${song.artist}`.toLowerCase().includes(normalizedQuery)),
        [normalizedQuery, songs],
    );
    const matchingAlbums = useMemo(
        () => albums.filter((album: Album) => `${album.title} ${album.artist}`.toLowerCase().includes(normalizedQuery)),
        [albums, normalizedQuery],
    );
    const visibleSongs = filter === 'albums' ? [] : matchingSongs;
    const visibleAlbums = filter === 'songs' ? [] : matchingAlbums;

    return (
        <div className="min-h-full pb-32 text-white">
            <Topbar />
            <main className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 lg:px-10">
                <section className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_10%,rgba(110,231,183,0.12),transparent_38%),linear-gradient(135deg,#151a17,#0d100e_70%)] px-6 py-8 sm:px-10 sm:py-10">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/75">Find your next favorite</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Search</h1>
                    <p className="mt-2 text-sm text-zinc-400">Look through songs, artists, and albums in the collection.</p>
                    <label className="mt-7 flex h-14 max-w-3xl items-center gap-3 rounded-2xl border border-white/[0.09] bg-black/25 px-4 text-zinc-400 transition focus-within:border-emerald-300/40 focus-within:bg-black/35">
                        <SearchIcon className="size-5 shrink-0 text-emerald-200" />
                        <span className="sr-only">Search songs, artists, and albums</span>
                        <input
                            autoFocus
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="What do you want to hear?"
                            className="min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-zinc-600"
                        />
                        {query && (
                            <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="grid size-8 place-items-center rounded-full text-zinc-500 transition hover:bg-white/[0.06] hover:text-white">
                                <X className="size-4" />
                            </button>
                        )}
                    </label>
                </section>

                <section className="pt-8" aria-label="Search filters">
                    <div className="flex flex-wrap gap-2">
                        {(['all', 'songs', 'albums'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={filter === option}
                                onClick={() => setFilter(option)}
                                className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${filter === option ? 'bg-emerald-300 text-zinc-950' : 'border border-white/[0.08] bg-white/[0.025] text-zinc-400 hover:bg-white/[0.06] hover:text-white'}`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </section>

                {!isLoaded || isLoading ? (
                    <div role="status" className="mt-8 flex min-h-48 items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                        <Disc3 className="size-5 animate-spin text-emerald-300" />
                        Loading music to search...
                    </div>
                ) : !isSignedIn ? (
                    <div className="mt-8 rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                        <Music2 className="mx-auto size-6 text-emerald-200" />
                        <h2 className="mt-4 font-medium">Sign in to search the collection</h2>
                        <p className="mt-2 text-sm text-zinc-500">Your music catalog is ready when you are.</p>
                        <div className="mt-5 flex justify-center [&_button]:h-10 [&_button]:rounded-full [&_button]:px-5 [&_button]:text-sm">
                            <SignInOAuthButtons />
                        </div>
                    </div>
                ) : error ? (
                    <div role="alert" className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-5 py-4">
                        <span className="flex items-center gap-2 text-sm text-zinc-300"><AlertCircle className="size-4 text-red-300" />{error}</span>
                        <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="text-sm font-medium text-emerald-200 hover:text-emerald-100">Try again</button>
                    </div>
                ) : normalizedQuery ? (
                    <div className="space-y-10 pt-9">
                        {visibleSongs.length > 0 && (
                            <section aria-labelledby="search-songs-heading">
                                <div className="mb-4 flex items-baseline justify-between gap-4">
                                    <h2 id="search-songs-heading" className="text-xl font-semibold">Songs</h2>
                                    <span className="text-xs text-zinc-500">{visibleSongs.length} results</span>
                                </div>
                                <SongGrid songs={visibleSongs} />
                            </section>
                        )}
                        {visibleAlbums.length > 0 && (
                            <section aria-labelledby="search-albums-heading">
                                <div className="mb-4 flex items-baseline justify-between gap-4">
                                    <h2 id="search-albums-heading" className="text-xl font-semibold">Albums</h2>
                                    <span className="text-xs text-zinc-500">{visibleAlbums.length} results</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                    {visibleAlbums.map((album) => (
                                        <Link key={album._id} to={`/albums/${album._id}`} className="group rounded-2xl border border-white/[0.05] bg-[#111512] p-3 transition hover:-translate-y-1 hover:border-emerald-300/20">
                                            <img src={album.imageUrl} alt={`${album.title} album cover`} className="aspect-square w-full rounded-xl object-cover" />
                                            <h3 className="mt-3 truncate text-sm font-medium group-hover:text-emerald-200">{album.title}</h3>
                                            <p className="mt-1 truncate text-xs text-zinc-500">{album.artist}</p>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                        {visibleSongs.length === 0 && visibleAlbums.length === 0 && (
                            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-12 text-center">
                                <SearchIcon className="mx-auto size-5 text-zinc-600" />
                                <h2 className="mt-3 font-medium">No results for “{query.trim()}”</h2>
                                <p className="mt-2 text-sm text-zinc-500">Try another title, artist, or album.</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <section className="pt-9">
                        <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">Start with an album</p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                            {albums.slice(0, 5).map((album) => (
                                <Link key={album._id} to={`/albums/${album._id}`} className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111512]">
                                    <img src={album.imageUrl} alt="" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
                                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
                                        <span className="block truncate text-sm font-semibold text-white">{album.title}</span>
                                        <span className="mt-1 block truncate text-xs text-zinc-300">{album.artist}</span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default SearchPage;
