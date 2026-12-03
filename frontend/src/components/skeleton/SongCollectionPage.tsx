import { useAuth } from '@clerk/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Topbar from '@/components/Topbar';
import { useMusicStore } from '@/stores/useMusicStore';
import CollectionHero from './CollectionHero';
import CollectionSongsSection from './CollectionSongsSection';
import { collectionDetails, getCollectionFetcher, type CollectionKind } from './collectionDetails';

const SongCollectionPage = ({ collection }: { collection: CollectionKind }) => {
    const { isLoaded, isSignedIn, getToken } = useAuth();
    const details = collectionDetails[collection];
    const songs = useMusicStore((state) => state[details.songsKey]);
    const isLoading = useMusicStore((state) => state.collectionLoading[collection]);
    const fetchSongs = useMusicStore(getCollectionFetcher(collection));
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
                    setLoadError(`${details.title} could not be loaded. Check your connection and try again.`);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [details.title, fetchSongs, getToken, isLoaded, isSignedIn, retryCount]);

    return (
        <div className="min-h-full pb-32 text-white">
            <Topbar />
            <main className="mx-auto max-w-[1320px] px-5 py-7 sm:px-8 lg:px-10">
                <Link
                    to="/discover"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
                >
                    <ArrowLeft className="size-4" />
                    Back to discover
                </Link>
                <CollectionHero details={details} />
                <CollectionSongsSection
                    collection={collection}
                    tag={details.tag}
                    isLoaded={isLoaded}
                    isSignedIn={Boolean(isSignedIn)}
                    isLoading={isLoading}
                    error={loadError}
                    songs={songs}
                    onRetry={() => setRetryCount((count) => count + 1)}
                />
            </main>
        </div>
    );
};

export default SongCollectionPage;
