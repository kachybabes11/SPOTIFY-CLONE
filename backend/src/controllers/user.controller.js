import { clerkClient, getAuth } from '@clerk/express';
import mongoose from 'mongoose';
import {User} from '../models/user.model.js'
import {Song} from '../models/song.model.js';
import {Album} from '../models/album.model.js';
import {Message} from '../models/message.model.js';

const populateSavedLibrary = (query) => query
    .populate({ path: 'savedSongs', options: { sort: { title: 1 } } })
    .populate({ path: 'savedAlbums', options: { sort: { title: 1 } } });

const ensureUserProfile = async (clerkId) => {
    const existingUser = await User.findOne({ clerkId });
    if (existingUser) return existingUser;

    const clerkUser = await clerkClient.users.getUser(clerkId);
    const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ')
        || clerkUser.username
        || clerkUser.primaryEmailAddress?.emailAddress
        || 'Listener';

    try {
        return await User.findOneAndUpdate(
            { clerkId },
            {
                $setOnInsert: {
                    clerkId,
                    fullName,
                    imageUrl: clerkUser.imageUrl,
                },
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
        );
    } catch (error) {
        if (error.code !== 11000) throw error;
        const user = await User.findOne({ clerkId });
        if (!user) throw error;
        return user;
    }
};

export const getSavedLibrary = async (req, res) => {
    try {
        const { userId } = getAuth(req);
        await ensureUserProfile(userId);
        const user = await populateSavedLibrary(User.findOne({ clerkId: userId }));

        return res.status(200).json({
            songs: user.savedSongs.filter(Boolean),
            albums: user.savedAlbums.filter(Boolean),
        });
    } catch (error) {
        console.error('Error fetching saved library:', error);
        return res.status(500).json({ message: 'Error fetching saved library' });
    }
};

const updateSavedItem = async (req, res, itemType, shouldSave) => {
    const { userId } = getAuth(req);
    const userProfile = await ensureUserProfile(userId);
    const itemId = req.params[`${itemType}Id`];
    if (!mongoose.isValidObjectId(itemId)) {
        return res.status(400).json({ message: `Invalid ${itemType} ID` });
    }

    const Model = itemType === 'song' ? Song : Album;
    const savedField = itemType === 'song' ? 'savedSongs' : 'savedAlbums';
    const item = await Model.exists({ _id: itemId });
    if (!item && shouldSave) {
        return res.status(404).json({ message: `${itemType} not found` });
    }

    const user = await populateSavedLibrary(User.findByIdAndUpdate(
        userProfile._id,
        { [shouldSave ? '$addToSet' : '$pull']: { [savedField]: itemId } },
        { new: true },
    ));

    return res.status(200).json({
        songs: user.savedSongs.filter(Boolean),
        albums: user.savedAlbums.filter(Boolean),
    });
};

export const saveSong = async (req, res) => {
    try {
        return await updateSavedItem(req, res, 'song', true);
    } catch (error) {
        console.error('Error saving song:', error);
        return res.status(500).json({ message: 'Error saving song' });
    }
};

export const removeSavedSong = async (req, res) => {
    try {
        return await updateSavedItem(req, res, 'song', false);
    } catch (error) {
        console.error('Error removing saved song:', error);
        return res.status(500).json({ message: 'Error removing saved song' });
    }
};

export const saveAlbum = async (req, res) => {
    try {
        return await updateSavedItem(req, res, 'album', true);
    } catch (error) {
        console.error('Error saving album:', error);
        return res.status(500).json({ message: 'Error saving album' });
    }
};

export const removeSavedAlbum = async (req, res) => {
    try {
        return await updateSavedItem(req, res, 'album', false);
    } catch (error) {
        console.error('Error removing saved album:', error);
        return res.status(500).json({ message: 'Error removing saved album' });
    }
};

export const getUsers = async (req, res) => {
    try {
        const currentUserId = getAuth(req).userId;
        const users = await User.find({ clerkId: { $ne: currentUserId } })
            .select('_id clerkId fullName imageUrl')
            .sort({ fullName: 1 })
            .lean();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
}

export const getActivityUsers = async (req, res) => {
    try {
        const { userId } = getAuth(req);
        const currentUser = await ensureUserProfile(userId);
        const interactions = await Message.aggregate([
            {
                $match: {
                    $or: [
                        { senderId: currentUser._id },
                        { receiverId: currentUser._id },
                    ],
                },
            },
            {
                $project: {
                    friendId: {
                        $cond: [
                            { $eq: ['$senderId', currentUser._id] },
                            '$receiverId',
                            '$senderId',
                        ],
                    },
                    lastInteraction: '$createdAt',
                },
            },
            {
                $group: {
                    _id: '$friendId',
                    lastInteraction: { $max: '$lastInteraction' },
                },
            },
            { $sort: { lastInteraction: -1 } },
        ]);
        const activityUsers = await User.find({
            _id: { $in: interactions.map(({ _id }) => _id) },
        }).select('_id clerkId fullName imageUrl').lean();
        const usersById = new Map(activityUsers.map((user) => [user._id.toString(), user]));
        const users = interactions
            .map(({ _id, lastInteraction }) => {
                const user = usersById.get(_id.toString());
                return user ? { ...user, lastInteraction } : null;
            })
            .filter(Boolean);

        return res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching friends activity:', error);
        return res.status(500).json({ message: 'Error fetching friends activity' });
    }
};

export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error: error.message });
    }
}

export const createUser = async (req, res) => {
    try {
        const { fullName, bio, imageUrl } = req.body;
        if (!fullName || !imageUrl) {
            return res.status(400).json({ message: 'fullName and imageUrl are required' });
        }

        const clerkId = getAuth(req).userId;
        const existingUser = await User.findOne({ clerkId });
        if (existingUser) {
            return res.status(200).json(existingUser);
        }

        const user = await User.create({ fullName, bio, imageUrl, clerkId });
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error creating user', error: error.message });
    }
}

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, bio, imageUrl } = req.body;
        const user = await User.findByIdAndUpdate(id, { fullName, bio, imageUrl }, { new: true });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error: error.message });
    }
}

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
}

export const getMessages = async (req, res) => {
    try {
        const myClerkId = getAuth(req).userId;
        const { userId: friendClerkId } = req.params;
        if (myClerkId === friendClerkId) {
            return res.status(400).json({ message: 'A conversation requires another listener.' });
        }

        const [myUser, friend] = await Promise.all([
            ensureUserProfile(myClerkId),
            User.findOne({ clerkId: friendClerkId }).select('_id clerkId').lean(),
        ]);
        if (!friend) {
            return res.status(404).json({ message: 'Listener not found.' });
        }

        const messages = await Message.find({
            $or: [
                { senderId: myUser._id, receiverId: friend._id },
                { senderId: friend._id, receiverId: myUser._id }
            ]
        })
            .populate('senderId', 'clerkId')
            .populate('receiverId', 'clerkId')
            .sort({ createdAt: 1 })
            .lean();
        const publicMessages = messages.map(({ senderId, receiverId, ...message }) => ({
            ...message,
            senderId: senderId.clerkId,
            receiverId: receiverId.clerkId,
        }));
        res.status(200).json(publicMessages);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching messages', error: error.message });
    }
}