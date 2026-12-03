import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    }, 
    bio: {
        type: String,
        default: '',
    },
    imageUrl: {
        type: String,
        required: true, 
    },
    clerkId: {
        type: String,
        required: true,
        unique: true,
    },
    savedSongs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Song',
    }],
    savedAlbums: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Album',
    }],
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);