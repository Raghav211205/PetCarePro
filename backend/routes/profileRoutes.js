const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');
const User = require('../models/User'); // Update relative path to User model if necessary
const Admin = require('../models/Admin');
const auth = require('../middleware/authMiddleware'); // Match exact auth middleware file name

// @route   GET api/profile
// @desc    Get current user's profile and name
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId || (typeof req.user === 'string' ? req.user : null);

        let user = await User.findById(userId).select('-password');
        if (!user) {
            user = await Admin.findById(userId).select('-password');
        }
        let profile = await Profile.findOne({ user: userId });
        
        if (user && !profile) {
            // Auto-create an empty profile if one doesn't exist yet
            profile = new Profile({ user: userId });
            await profile.save();
        }
        
        res.json({ user, profile });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/profile/update
// @desc    Update user details and profile info
// @access  Private
router.put('/update', auth, async (req, res) => {
    const { name, email, phone, address, bio } = req.body;
    try {
        const userId = req.user?.id || req.user?._id || req.userId || (typeof req.user === 'string' ? req.user : null);

        let user = await User.findById(userId);
        if (!user) {
            user = await Admin.findById(userId);
        }
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        if (name) user.name = name;
        if (email) user.email = email;
        await user.save();

        let profile = await Profile.findOne({ user: userId });
        if (!profile) {
            profile = new Profile({ user: userId });
        }
        if (phone !== undefined) profile.phone = phone;
        if (address !== undefined) profile.address = address;
        if (bio !== undefined) profile.bio = bio;
        await profile.save();

        const safeUser = user.toObject();
        delete safeUser.password;
        
        res.json({ msg: 'Profile updated successfully', user: safeUser, profile });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/profile/photo
// @desc    Update profile photo
// @access  Private
router.put('/photo', auth, async (req, res) => {
    const { photo } = req.body;
    try {
        const userId = req.user?.id || req.user?._id || req.userId || (typeof req.user === 'string' ? req.user : null);

        let profile = await Profile.findOne({ user: userId });
        
        if (!profile) {
            profile = new Profile({ user: userId, photo });
            await profile.save();
        } else {
            profile.photo = photo;
            await profile.save();
        }
        
        res.json({ msg: 'Photo updated successfully', profile });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;