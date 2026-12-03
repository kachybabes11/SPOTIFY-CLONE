import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    artist: {
        type: String,
        required: true,
    },
    duration: {
        type: Number,
        required: true,
    },
    audioUrl: {
        type: String,
        required: true,
    },
    imageUrl: {
        type: String,
        required: true,
    },
    albumId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Album',
        required: false,
    },
    isMadeForYou: {
        type: Boolean,
        default: false,
    },
    playCount: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

export const Song = mongoose.model('Song', songSchema);