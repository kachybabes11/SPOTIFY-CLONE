import {Song} from '../models/song.model.js'

export const getSongs = async (req, res) => {
    try {
        const songs = await Song.find().sort({ createdAt: -1 }).limit(20); // Fetch the latest 20 songs
        res.status(200).json(songs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching songs', error: error.message });
    }   
}    

export const getSongById = async (req, res) => {
    try {
        const { id } = req.params;
        const song = await Song.findById(id);
        if (!song) {
            return res.status(404).json({ message: 'Song not found' });
        }
        res.status(200).json(song);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching song', error: error.message });
    }
}

export const getFeaturedSongs = async (req, res) => {
    try {
        const featuredSongs = await Song.aggregate([
            { $sample: { size: 4 } },
            { $project: { 
                _id: 1, 
                title: 1, 
                artist: 1, 
                imageUrl: 1, 
                audioUrl: 1,
                duration: 1,
                albumId: 1,
                createdAt: 1,
                updatedAt: 1,
            } },
        ]);
        res.status(200).json(featuredSongs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching featured songs', error: error.message });
    }   
}

export const getTrendingSongs = async (req, res) => {
    try {
        const trendingSongs = await Song.aggregate([
            { $sort: { playCount: -1, createdAt: -1 } },
            { $limit: 4 }
        ]);
        res.status(200).json(trendingSongs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching trending songs', error: error.message });
    }
}

export const getMadeForYou = async (req, res) => {
    try {
        const madeForYouSongs = await Song.find({ isMadeForYou: true })
            .sort({ createdAt: -1 })
            .limit(4)
            .lean();
        if (madeForYouSongs.length < 4) {
            const fallbackSongs = await Song.find({ isMadeForYou: { $ne: true } })
                .sort({ createdAt: -1 })
                .limit(4 - madeForYouSongs.length)
                .lean();
            madeForYouSongs.push(...fallbackSongs);
        }
        res.status(200).json(madeForYouSongs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching Made for You songs', error: error.message });
    } 
}  