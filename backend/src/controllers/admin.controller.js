import { clerkClient, getAuth } from '@clerk/express';
import {Song } from '../models/song.model.js'
import {Album} from '../models/album.model.js'
import cloudinary from '../lib/cloudinary.js';
import {isAdminEmail} from '../middleware/auth.middleware.js';


function uploadtoCloudinary(file) {
    try {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.upload(file.tempFilePath,
                 { resource_type: "auto" }, 
                 (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.secure_url);
                }
            });
        });
    } catch (error) {
        console.error('Error uploading to Cloudinary:', error);
        throw error;
    }
}

export const createSong = async (req, res) => {
    try{
        if(!req.files || !req.files.audioFile || !req.files.imageFile){
            return res.status(400).json({ message: 'Please upload all files' });
        }

        const { title, artist, albumId, isMadeForYou } = req.body;
        const audioFile = req.files.audioFile;
        const imageFile = req.files.imageFile;
        const duration = Number(req.body.duration);

        if (!title?.trim() || !artist?.trim() || !Number.isFinite(duration) || duration <= 0) {
            return res.status(400).json({ message: 'A title, artist, and valid audio duration are required' });
        }

        const audioUrl = await uploadtoCloudinary(audioFile);
        const imageUrl = await uploadtoCloudinary(imageFile);

        const song = new Song({
            title: title.trim(),
            artist: artist.trim(),
            audioUrl,
            imageUrl,
            duration,
            albumId: albumId || null,
            isMadeForYou: isMadeForYou === true || isMadeForYou === 'true',
        });

        await song.save();

        //if song is associated with an album, update the album's songs array
        if (albumId) {
            await Album.findByIdAndUpdate(albumId, { $push: { songs: song._id } });
        }
        res.status(201).json({ message: 'Song created successfully', song });
    }
    catch(err){
        res.status(500).json({ message: 'Error creating song', error: err.message });   
    }
}

export const deleteSong = async (req, res) => {
    try {
        const {id} = req.params;
        const song = await Song.findById(id);

        if (!song) {
            return res.status(404).json({ message: 'Song not found' });
        }

        if(song.albumId){
            await Album.findByIdAndUpdate(song.albumId, { $pull: { songs: song._id } });
        }

        await Song.findByIdAndDelete(id);
        res.status(200).json({ message: 'Song deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting song', error: error.message });
    }
}

export const createAlbum = async (req, res) => {
    try{
        const {title, artist} = req.body;
        const releaseYear = Number(req.body.releaseYear);
        const imageFile = req.files?.imageFile;

        if (!imageFile || !title?.trim() || !artist?.trim() || !Number.isInteger(releaseYear) || releaseYear < 1900 || releaseYear > new Date().getFullYear() + 5) {
            return res.status(400).json({ message: 'A title, artist, valid release year, and cover image are required' });
        }
        const imageUrl = await uploadtoCloudinary(imageFile);

        const album = new Album({
            title: title.trim(),
            artist: artist.trim(),
            releaseYear,
            imageUrl
        });

        await album.save();
        res.status(201).json({ message: 'Album created successfully', album });
    }
    catch (error){
        res.status(500).json({ message: 'Error creating album', error: error.message });
    }

}

export const deleteAlbum = async (req, res) => {
    try {
        const {id} = req.params;
        const album = await Album.findById(id);
        
        if(!album){
            return res.status(404).json({ message: 'Album not found' });
        }
        await Song.deleteMany({ albumId: id });
        await Album.findByIdAndDelete(id);
        res.status(200).json({ message: 'Album and associated songs deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting album', error: error.message });
    }
}

export const checkAdmin = async (req, res) => {
    try {
        const currentUser = await clerkClient.users.getUser(getAuth(req).userId);
        const isAdmin = isAdminEmail(currentUser.primaryEmailAddress?.emailAddress);
        res.status(200).json({ isAdmin });
    } catch (error) {
        res.status(500).json({ message: 'Error checking admin status', error: error.message });
    }
}
