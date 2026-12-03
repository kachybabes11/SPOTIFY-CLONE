import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Disc3, Music2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import SaveToLibraryButton from '@/components/SaveToLibraryButton';
import Topbar from '@/components/Topbar';
import SignInOAuthButtons from '@/components/SignInOAuthButtons';
import { useMusicStore } from '@/stores/useMusicStore';

const LibraryPage = () => {
    const { isLoaded, isSignedIn } = useAuth();
    const [retryCount, setRetryCount] = useState(0);
    const [loadError, setLoadError] = useState<string | null>(null);
    const savedSongs = useMusicStore((state) => state.savedSongs);
    const savedAlbums = useMusicStore((state) => state.savedAlbums);
    const isLibraryLoading = useMusicStore((state) => state.isLibraryLoading);
    const fetchSavedLibrary = useMusicStore((state) => state.fetchSavedLibrary);

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;
        let cancelled = false;
        void fetchSavedLibrary()
            .then(() => {
                if (!cancelled) setLoadError(null);
            })
            .catch(() => {
                if (!cancelled) {
                    setLoadError('Your library could not be loaded. Check your connection and try again.');
                }
            });
        return () => {
            cancelled = true;
        };
    }, [fetchSavedLibrary, isLoaded, isSignedIn, retryCount]);

    const hasSavedItems = savedSongs.length > 0 || savedAlbums.length > 0;

    return (
        <div className="min-h-full pb-32 text-white">
            <Topbar />
            <main className="mx-auto max-w-[1320px] px-5 py-7 sm:px-8 lg:px-10">
                <div className="mb-8">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/80">Your collection</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your library</h1>
                    <p className="mt-2 text-sm text-zinc-500">The albums and tracks you’ve saved.</p>
                </div>

                {!isLoaded ? (
                    <div className="flex min-h-56 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                        Loading your library...
                    </div>
                ) : !isSignedIn ? (
                    <div className="rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-emerald-200">
                            <Music2 className="size-5" />
                        </div>
                        <h2 className="font-medium">Sign in to see your library</h2>
                        <p className="mt-2 text-sm text-zinc-500">Saved albums and songs stay with your account.</p>
                        <div className="mt-5 flex justify-center [&_button]:h-10 [&_button]:rounded-full [&_button]:px-5 [&_button]:text-sm">
                            <SignInOAuthButtons />
                        </div>
                    </div>
                ) : isLibraryLoading ? (
                    <div className="flex min-h-56 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-400">
                        Loading your library...
                    </div>
                ) : loadError ? (
                    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-6 py-10 text-center">
                        <AlertCircle className="size-5 text-red-300" />
                        <p className="text-sm text-zinc-300">{loadError}</p>
                        <button
                            type="button"
                            onClick={() => setRetryCount((count) => count + 1)}
                            className="rounded-full border border-white/10 px-4 py-2 text-sm transition hover:bg-white/[0.06]"
                        >
                            Try again
                        </button>
                    </div>
                ) : !hasSavedItems ? (
                    <div className="rounded-2xl border border-white/[0.06] bg-[#101411] px-6 py-12 text-center">
                        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-emerald-200">
                            <Music2 className="size-5" />
                        </div>
                        <h2 className="font-medium">Make this space yours</h2>
                        <p className="mt-2 text-sm text-zinc-500">Save songs and albums and you’ll find them here.</p>
                        <Link to="/" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-300 transition hover:text-emerald-200">
                            Explore music
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {savedAlbums.length > 0 && (
                            <section aria-labelledby="saved-albums-heading">
                                <div className="mb-4 flex items-center gap-2">
                                    <Disc3 className="size-4 text-emerald-300" />
                                    <h2 id="saved-albums-heading" className="text-lg font-semibold">Albums</h2>
                                    <span className="text-xs text-zinc-600">{savedAlbums.length}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
                                    {savedAlbums.map((album) => (
                                        <article key={album._id} className="group rounded-2xl border border-white/[0.05] bg-[#111512] p-2.5 transition hover:-translate-y-1 hover:border-emerald-300/20 sm:p-3">
                                            <Link to={`/albums/${album._id}`} className="block">
                                                <img src={album.imageUrl} alt={`${album.title} album cover`} className="aspect-square w-full rounded-xl object-cover" />
                                                <h3 className="mt-3 truncate text-sm font-medium text-zinc-100 group-hover:text-emerald-200">{album.title}</h3>
                                                <p className="mt-1 truncate text-xs text-zinc-500">{album.artist} · {album.releaseYear}</p>
                                            </Link>
                                            <div className="mt-2 flex justify-end">
                                                <SaveToLibraryButton itemId={album._id} itemType="album" />
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        )}

                        {savedSongs.length > 0 && (
                            <section aria-labelledby="saved-songs-heading">
                                <div className="mb-4 flex items-center gap-2">
                                    <Music2 className="size-4 text-emerald-300" />
                                    <h2 id="saved-songs-heading" className="text-lg font-semibold">Songs</h2>
                                    <span className="text-xs text-zinc-600">{savedSongs.length}</span>
                                </div>
                                <ul className="divide-y divide-white/[0.05] rounded-2xl border border-white/[0.06] bg-[#101311]">
                                    {savedSongs.map((song) => (
                                        <li key={song._id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
                                            <img src={song.imageUrl} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                                            <Link to={`/songs/${song._id}`} className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-zinc-100 hover:text-emerald-200">{song.title}</span>
                                                <span className="mt-1 block truncate text-xs text-zinc-500">{song.artist}</span>
                                            </Link>
                                            <SaveToLibraryButton itemId={song._id} itemType="song" />
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default LibraryPage;
