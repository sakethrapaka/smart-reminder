const express = require('express');
const router = express.Router();
const {
    registerInit,
    verifyOTP,
    createPassword,
    loginUser,
    forgotPassword,
    resetPassword,
    resendOTP,
    refreshToken,
    logoutUser,
    getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register-init', registerInit);
router.post('/verify-otp', verifyOTP);
router.post('/create-password', createPassword);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/resend-otp', resendOTP);
router.post('/refresh', refreshToken);
router.post('/logout', logoutUser);
router.get('/me', protect, getMe);

module.exports = router;
