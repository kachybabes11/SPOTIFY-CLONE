import {Song} from '../models/song.model.js';
import {User} from '../models/user.model.js';
import {Album} from '../models/album.model.js';

export const getStats = async (req, res) => {
    try {
        const [totalSongs, totalUsers, totalAlbums, artists] = await Promise.all([
            Song.countDocuments(),
            User.countDocuments(),
            Album.countDocuments(),
            Song.distinct('artist')
        ]);
        res.status(200).json({
            totalSongs,
            totalUsers,
            totalAlbums,
            totalArtists: artists.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats', error: error.message });
    }
}
