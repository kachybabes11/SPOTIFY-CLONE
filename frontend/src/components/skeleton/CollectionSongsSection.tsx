import type { Song } from '@/types';
import CollectionState from './CollectionState';
import SongGrid from './SongGrid';

type CollectionSongsSectionProps = {
    collection: string;
    tag: string;
    isLoaded: boolean;
    isSignedIn: boolean;
    isLoading: boolean;
    error: string | null;
    songs: Song[];
    onRetry: () => void;
};

const CollectionSongsSection = ({
    collection,
    tag,
    isLoaded,
    isSignedIn,
    isLoading,
    error,
    songs,
    onRetry,
}: CollectionSongsSectionProps) => {
    const state = !isLoaded
        ? 'loading'
        : !isSignedIn
            ? 'signed-out'
            : isLoading
                ? 'loading'
                : error
                    ? 'error'
                    : songs.length === 0
                        ? 'empty'
                        : null;

    return (
        <section className="pt-9 sm:pt-11" aria-labelledby={`${collection}-heading`}>
            <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">{tag}</p>
                    <h2 id={`${collection}-heading`} className="text-2xl font-semibold tracking-tight">Press play</h2>
                </div>
                {!isLoading && !error && songs.length > 0 && (
                    <span className="text-sm text-zinc-500">
                        {songs.length} {songs.length === 1 ? 'track' : 'tracks'}
                    </span>
                )}
            </div>
            {state ? (
                <CollectionState state={state} error={error} onRetry={onRetry} />
            ) : (
                <SongGrid songs={songs} />
            )}
        </section>
    );
};

export default CollectionSongsSection;
