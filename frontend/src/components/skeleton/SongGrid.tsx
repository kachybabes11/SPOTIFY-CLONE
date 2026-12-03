import { usePlayerStore } from '@/stores/usePlayerStore';
import type { Song } from '@/types';
import SongCard from './SongCard';

const SongGrid = ({ songs }: { songs: Song[] }) => {
    const currentSong = usePlayerStore((state) => state.currentSong);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const playSong = usePlayerStore((state) => state.playSong);

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {songs.map((song, index) => (
                <SongCard
                    key={song._id}
                    song={song}
                    index={index}
                    currentSong={currentSong}
                    isPlaying={isPlaying}
                    onPlay={(selectedSong) => void playSong(selectedSong, songs)}
                />
            ))}
        </div>
    );
};

export default SongGrid;
