
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const registerUser = async (username, email, password) => {
    // Check if user exists by username OR email
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
        throw new Error('Username or Email already exists');
    }

    const user = new User({ username, email, password });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { token, user: { _id: user._id, username: user.username, email: user.email } };
};

export const loginUser = async (identifier, password) => {
    // Allow login with either username or email
    const user = await User.findOne({
        $or: [{ username: identifier }, { email: identifier }]
    });

    if (!user) {
        throw new Error('Invalid credentials');
    }
    console.log(user, identifier);
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { token, user: { _id: user._id, username: user.username, email: user.email } };
};

export const getMe = async (userId) => {
    const user = await User.findById(userId).select('-password');
    if (!user) throw new Error('User not found');
    return user;
};
