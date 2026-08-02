const express = require('express');
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  uploadAvatar,
  forgotPassword,
  resetPassword,
  logout
} = require('../controllers/authController');

const {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation
} = require('../utils/validators');

const { protect } = require('../middleware/auth');
const { uploadAvatar: avatarUploadMiddleware } = require('../middleware/upload');

const router = express.Router();

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfileValidation, updateProfile);
router.put('/change-password', protect, changePasswordValidation, changePassword);
router.put('/avatar', protect, avatarUploadMiddleware.single('avatar'), uploadAvatar);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resetToken', resetPassword);

module.exports = router;
