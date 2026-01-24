
import * as authService from '../services/authService.js';
import { HTTP_STATUS } from '../config/constants.js';

export const register = async (req, res) => {
    try {
        const { email, username, password } = req.body;
        if (!email || !password) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ message: 'Username and password are required.' });
        }

        const { user, token } = await authService.registerUser(username, email, password);
        res.status(HTTP_STATUS.CREATED).json({ user, token });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(HTTP_STATUS.BAD_REQUEST).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        
        const { identifier, password } = req.body;        
        const { user, token } = await authService.loginUser(identifier, password);
        res.status(HTTP_STATUS.OK).json({ user, token });
    } catch (error) {
        const status = error.message === 'Invalid credentials' ? HTTP_STATUS.UNAUTHORIZED : HTTP_STATUS.BAD_REQUEST;
        res.status(status).json({ message: error.message });
    }
};

export const getMe = async (req, res) => {
    res.status(HTTP_STATUS.OK).json(req.user);
};
