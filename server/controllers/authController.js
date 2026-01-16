const { readUsers, writeUsers } = require('../utils/mockDb');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const bcrypt = require('bcryptjs');

// Helper to generate 6 digit OTP
const generateOTPCode = () => '123456';

// @desc    Initiate Registration (Step 1)
// @route   POST /api/auth/register-init
const registerInit = async (req, res) => {
    try {
        const { firstName, lastName, mobile } = req.body;

        if (!firstName || !lastName || !mobile) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        let users = readUsers();

        // Check if user already fully registered
        const existingUser = users.find(u => u.mobile === mobile && u.isRegistered);
        if (existingUser) {
            return res.status(400).json({ message: 'Mobile number already registered' });
        }

        // Check if there is a pending registration, if so update it, else create new
        let userIndex = users.findIndex(u => u.mobile === mobile);
        const otp = generateOTPCode();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins

        const userData = {
            id: userIndex !== -1 ? users[userIndex].id : Date.now().toString(),
            firstName,
            lastName,
            mobile,
            otp,
            otpExpires,
            isRegistered: false,
            isVerified: false
        };

        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...userData };
        } else {
            users.push(userData);
        }

        writeUsers(users);

        console.log(`[MOCK OTP] For ${mobile}: ${otp}`);

        res.status(200).json({
            message: 'OTP sent successfully',
            mobile
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify OTP (Step 2)
// @route   POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
    try {
        const { mobile, otp } = req.body;
        let users = readUsers();
        let userIndex = users.findIndex(u => u.mobile === mobile);

        if (userIndex === -1) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = users[userIndex];

        if (user.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (user.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'OTP expired' });
        }

        // Mark as verified
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;

        // Generate a temporary token provided to the client to authorize password creation
        // For simplicity in this mock, we'll just rely on the mobile number being "verified" in the DB state
        // In a real app, sign a temporary JWT

        users[userIndex] = user;
        writeUsers(users);

        res.status(200).json({ message: 'OTP verified', mobile });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create Password (Step 3)
// @route   POST /api/auth/create-password
const createPassword = async (req, res) => {
    try {
        const { mobile, password } = req.body;
        let users = readUsers();
        let userIndex = users.findIndex(u => u.mobile === mobile);

        if (userIndex === -1) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = users[userIndex];

        if (!user.isVerified) {
            return res.status(400).json({ message: 'Mobile not verified' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        user.isRegistered = true;

        users[userIndex] = user;
        writeUsers(users);

        res.status(200).json({ message: 'Password set successfully. Please login.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Login
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    try {
        const { mobile, password } = req.body;
        const users = readUsers();
        const user = users.find(u => u.mobile === mobile && u.isRegistered);

        if (user && (await bcrypt.compare(password, user.password))) {
            const accessToken = generateAccessToken(user.id);
            const refreshToken = generateRefreshToken(user.id);

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });

            res.json({
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                mobile: user.mobile,
                accessToken,
            });
        } else {
            res.status(401).json({ message: 'Invalid mobile or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Forgot Password - Send OTP
// @route   POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
    try {
        const { mobile } = req.body;
        let users = readUsers();
        let userIndex = users.findIndex(u => u.mobile === mobile && u.isRegistered);

        if (userIndex === -1) {
            return res.status(404).json({ message: 'User not registered' });
        }

        const otp = generateOTPCode();
        users[userIndex].otp = otp;
        users[userIndex].otpExpires = Date.now() + 10 * 60 * 1000;

        // We set isVerified to false strictly for the reset flow context if we wanted to be rigorous,
        // but here we just check OTP later.

        writeUsers(users);
        console.log(`[MOCK OTP RESEND] For ${mobile}: ${otp}`);

        res.json({ message: 'OTP sent to mobile', mobile });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset Password (after OTP)
// @route   POST /api/auth/reset-password
const resetPassword = async (req, res) => {
    try {
        const { mobile, otp, newPassword } = req.body;
        let users = readUsers();
        let userIndex = users.findIndex(u => u.mobile === mobile);

        if (userIndex === -1) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = users[userIndex];

        if (user.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (user.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'OTP expired' });
        }

        // Set new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        // Clear OTP
        user.otp = undefined;
        user.otpExpires = undefined;

        users[userIndex] = user;
        writeUsers(users);

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Resend OTP (Generic)
// @route   POST /api/auth/resend-otp
const resendOTP = async (req, res) => {
    try {
        const { mobile } = req.body;
        let users = readUsers();
        let userIndex = users.findIndex(u => u.mobile === mobile);

        if (userIndex === -1) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otp = generateOTPCode();
        users[userIndex].otp = otp;
        users[userIndex].otpExpires = Date.now() + 10 * 60 * 1000;
        writeUsers(users);

        console.log(`[MOCK OTP RESEND] For ${mobile}: ${otp}`);
        res.json({ message: 'OTP resent successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Me
// @route   GET /api/auth/me
const getMe = async (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.id === req.user.id);
    if (user) {
        res.json({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            mobile: user.mobile
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Refresh Token
// @route   POST /api/auth/refresh
const refreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    // Implementation remains similar but strictly no DB lookup for refresh in this simple mock 
    // or we look up by ID using JWT decode
    const jwt = require('jsonwebtoken');
    if (!refreshToken) return res.status(401).json({ message: 'No token' });

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const accessToken = generateAccessToken(decoded.id);
        res.json({ accessToken });
    } catch (error) {
        res.status(401).json({ message: 'Token failed' });
    }
}

const logoutUser = (req, res) => {
    res.cookie('refreshToken', '', { httpOnly: true, expires: new Date(0) });
    res.status(200).json({ message: 'Logged out' });
}

module.exports = {
    registerInit,
    verifyOTP,
    createPassword,
    loginUser,
    forgotPassword,
    resetPassword,
    resendOTP,
    getMe,
    refreshToken,
    logoutUser
};
