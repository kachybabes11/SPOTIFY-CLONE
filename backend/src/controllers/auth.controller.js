import { getAuth } from '@clerk/express';
import { User } from '../models/user.model.js';

export const authCallback = async (req, res) => {
    try {
        const { fullName, imageUrl } = req.body;
        if (typeof fullName !== 'string' || !fullName.trim() ||
            typeof imageUrl !== 'string' || !imageUrl.trim()) {
            return res.status(400).json({ message: 'fullName and imageUrl are required' });
        }

        const clerkId = getAuth(req).userId;
        let user;
        try {
            user = await User.findOneAndUpdate(
                { clerkId },
                { $set: { fullName: fullName.trim(), imageUrl: imageUrl.trim() } },
                { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
            );
        } catch (error) {
            if (error.code !== 11000) throw error;
            user = await User.findOne({ clerkId });
            if (!user) throw error;
        }

        return res.status(200).json({ message: 'User saved successfully', user });
    } catch (error) {
        console.error('Error saving authenticated user:', error);
        return res.status(500).json({ message: 'Error saving user' });
    }
};
