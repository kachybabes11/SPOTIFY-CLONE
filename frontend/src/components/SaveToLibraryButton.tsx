import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useState } from 'react';
import { useMusicStore } from '@/stores/useMusicStore';

type SaveToLibraryButtonProps = {
    itemId: string;
    itemType: 'song' | 'album';
    className?: string;
};

const SaveToLibraryButton = ({ itemId, itemType, className = '' }: SaveToLibraryButtonProps) => {
    const [saveError, setSaveError] = useState<string | null>(null);
    const savedSongs = useMusicStore((state) => state.savedSongs);
    const savedAlbums = useMusicStore((state) => state.savedAlbums);
    const isSavingItem = useMusicStore((state) => state.isSavingItem);
    const saveSong = useMusicStore((state) => state.saveSong);
    const removeSavedSong = useMusicStore((state) => state.removeSavedSong);
    const saveAlbum = useMusicStore((state) => state.saveAlbum);
    const removeSavedAlbum = useMusicStore((state) => state.removeSavedAlbum);
    const savedItems = itemType === 'song' ? savedSongs : savedAlbums;
    const isSaved = savedItems.some((item) => item._id === itemId);

    const toggleSaved = async () => {
        setSaveError(null);
        try {
            if (itemType === 'song') {
                await (isSaved ? removeSavedSong(itemId) : saveSong(itemId));
            } else {
                await (isSaved ? removeSavedAlbum(itemId) : saveAlbum(itemId));
            }
        } catch {
            setSaveError(`Could not ${isSaved ? 'remove' : 'save'} this ${itemType}. Please try again.`);
        }
    };

    return (
        <span className="inline-flex flex-col items-end">
            <button
                type="button"
                aria-label={`${isSaved ? 'Remove from' : 'Save to'} your library`}
                aria-pressed={isSaved}
                disabled={isSavingItem}
                onClick={() => void toggleSaved()}
                className={`grid size-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-black/25 text-zinc-300 transition hover:border-emerald-300/30 hover:bg-emerald-300/10 hover:text-emerald-200 disabled:cursor-wait disabled:opacity-50 ${className}`}
            >
                {isSaved ? <BookmarkCheck className="size-4 text-emerald-300" /> : <Bookmark className="size-4" />}
            </button>
            {saveError && <span role="alert" className="mt-1 max-w-40 text-right text-[10px] text-red-300">{saveError}</span>}
        </span>
    );
};

export default SaveToLibraryButton;
