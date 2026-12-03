import { useAuth } from '@clerk/react';
import { ArrowRight, Disc3, Flame, Music2, Search, Sparkles, WandSparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Topbar from '@/components/Topbar';
import { useMusicStore } from '@/stores/useMusicStore';

const collections = [
    {
        title: 'Featured',
        description: 'Hand-picked tracks',
        href: '/featured',
        icon: Sparkles,
        className: 'from-emerald-300/[0.16] to-transparent',
        label: 'The spotlight',
    },
    {
        title: 'Trending',
        description: 'Popular lately',
        href: '/trending',
        icon: Flame,
        className: 'from-orange-300/[0.16] to-transparent',
        label: 'Right now',
    },
    {
        title: 'Made for you',
        description: 'Your personal mix',
        href: '/made-for-you',
        icon: WandSparkles,
        className: 'from-violet-300/[0.16] to-transparent',
        label: 'Your own mix',
    },
];

const DiscoverPage = () => {
    const { isLoaded, isSignedIn } = useAuth();
    const albums = useMusicStore((state) => state.albums);
    const isAlbumsLoading = useMusicStore((state) => state.isAlbumsLoading);
    const fetchAlbums = useMusicStore((state) => state.fetchAlbums);
    const [retryCount, setRetryCount] = useState(0);
    const [loadError, setLoadError] = useState<string | null>(null);
    const spotlightAlbum = albums[0];

    useEffect(() => {
        if (!isLoaded || !isSignedIn) return;
        let cancelled = false;
        void fetchAlbums()
            .then(() => {
                if (!cancelled) setLoadError(null);
            })
            .catch((error: unknown) => {
                console.error('Error loading discover albums:', error);
                if (!cancelled) setLoadError('Albums could not be loaded. Check your connection and try again.');
            });
        return () => {
            cancelled = true;
        };
    }, [fetchAlbums, isLoaded, isSignedIn, retryCount]);

    return (
        <div className="min-h-full pb-32 text-white">
            <Topbar />
            <main className="mx-auto max-w-[1320px] px-5 py-6 sm:px-8 lg:px-10">
                <section className={`relative isolate grid min-h-[270px] overflow-hidden rounded-3xl border border-white/[0.07] bg-[#101411] sm:min-h-[310px] ${spotlightAlbum ? 'lg:grid-cols-[1fr_0.85fr]' : ''}`}>
                    <div className="pointer-events-none absolute -left-20 -top-32 size-80 rounded-full bg-emerald-300/[0.08] blur-3xl" />
                    <div className="relative z-10 flex flex-col items-start justify-center px-6 py-9 sm:px-10 lg:px-12">
                        <p className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200/80">
                            <span className="size-1.5 rounded-full bg-emerald-300" />
                            Discover
                        </p>
                        <h1 className="max-w-lg text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                            Find your next repeat.
                        </h1>
                        <Link to="/search" className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-emerald-300 px-4 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-200">
                            <Search className="size-3.5" />
                            Browse music
                        </Link>
                    </div>
                    {spotlightAlbum && (
                        <Link to={`/albums/${spotlightAlbum._id}`} className="group relative z-10 hidden min-h-[270px] items-center justify-center overflow-hidden lg:flex">
                            <div className="absolute right-8 top-1/2 aspect-square w-[68%] max-w-[300px] -translate-y-1/2 rotate-6 rounded-[2rem] bg-emerald-200/10 transition duration-500 group-hover:rotate-3" />
                            <img
                                src={spotlightAlbum.imageUrl}
                                alt={`${spotlightAlbum.title} album cover`}
                                className="relative aspect-square w-[68%] max-w-[300px] -translate-x-3 rotate-[-4deg] rounded-[1.6rem] border border-white/10 object-cover shadow-2xl shadow-black/50 transition duration-500 group-hover:translate-x-0 group-hover:rotate-0"
                            />
                            <span className="absolute bottom-7 left-7 max-w-[55%] rounded-xl border border-white/10 bg-black/55 px-3 py-2 backdrop-blur-md">
                                <span className="block truncate text-xs font-semibold text-white">{spotlightAlbum.title}</span>
                                <span className="mt-0.5 block truncate text-[10px] text-zinc-400">{spotlightAlbum.artist}</span>
                            </span>
                            <span className="absolute right-8 top-8 text-[10px] font-medium uppercase tracking-[0.18em] text-white/40">On repeat</span>
                        </Link>
                    )}
                </section>

                <section className="pt-9 sm:pt-11" aria-labelledby="discover-collections-heading">
                    <div className="mb-4 flex items-end justify-between gap-4">
                        <div>
                            <h2 id="discover-collections-heading" className="text-xl font-semibold tracking-tight">Pick a lane</h2>
                        </div>
                        <Link to="/search" className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-emerald-200">
                            All music <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                        {collections.map(({ title, description, href, icon: Icon, className }) => (
                            <Link
                                key={title}
                                to={href}
                                className={`group relative isolate flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br ${className} p-4 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.12] sm:min-h-40 sm:p-5`}
                            >
                                <span className="pointer-events-none absolute -right-7 -top-8 size-36 rounded-full border border-white/[0.06] transition duration-500 group-hover:scale-110" />
                                <span className="relative flex items-start justify-between">
                                    <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-black/20 text-emerald-100">
                                        <Icon className="size-4" />
                                    </span>
                                    <span className={`mr-2 mt-1 block size-12 rounded-full border border-white/[0.08] bg-gradient-to-br ${className} transition group-hover:rotate-12 group-hover:scale-110`} />
                                </span>
                                <span className="relative mt-5 flex items-end justify-between gap-2">
                                    <span>
                                        <span className="block text-lg font-semibold tracking-tight">{title}</span>
                                        <span className="mt-0.5 block text-xs text-zinc-500">{description}</span>
                                    </span>
                                    <ArrowRight className="mb-1 size-4 shrink-0 text-zinc-500 transition group-hover:translate-x-1 group-hover:text-white" />
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="pt-8 sm:pt-10" aria-labelledby="discover-albums-heading">
                    <div className="mb-4 flex items-end justify-between gap-4">
                        <div>
                            <h2 id="discover-albums-heading" className="text-xl font-semibold tracking-tight">Albums</h2>
                        </div>
                        <Link to="/search?type=albums" className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-emerald-200">
                            More
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                    {!isLoaded || (isSignedIn && isAlbumsLoading) ? (
                        <div role="status" className="flex min-h-36 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-sm text-zinc-500">
                            <Disc3 className="mr-2 size-4 animate-spin text-emerald-300" />
                            Finding albums...
                        </div>
                    ) : !isSignedIn ? (
                        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-7 text-center">
                            <Music2 className="mx-auto size-5 text-zinc-500" />
                            <p className="mt-3 text-sm text-zinc-400">Sign in to browse the full album collection.</p>
                        </div>
                    ) : loadError ? (
                        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-5 py-4">
                            <span className="text-sm text-zinc-300">{loadError}</span>
                            <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="text-sm font-medium text-emerald-200 hover:text-emerald-100">
                                Try again
                            </button>
                        </div>
                    ) : albums.length > 0 ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
                            {albums.slice(0, 4).map((album) => (
                                <Link
                                    key={album._id}
                                    to={`/albums/${album._id}`}
                                    className="group rounded-2xl border border-white/[0.05] bg-[#111512] p-2.5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300/20 hover:bg-[#171c18] sm:p-3"
                                >
                                    <img src={album.imageUrl} alt={`${album.title} album cover`} loading="lazy" className="aspect-square w-full rounded-xl object-cover transition duration-500 group-hover:scale-[1.02]" />
                                    <h3 className="mt-3 truncate px-1 text-sm font-medium text-zinc-100 transition group-hover:text-emerald-200">{album.title}</h3>
                                    <p className="mt-1 truncate px-1 pb-1 text-xs text-zinc-500">{album.artist} · {album.releaseYear}</p>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-7 text-center text-sm text-zinc-500">
                            Albums will appear here when they’re added.
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default DiscoverPage;
