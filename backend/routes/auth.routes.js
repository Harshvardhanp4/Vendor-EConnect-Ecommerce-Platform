const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { registerValidation, loginValidation } = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');

// Public routes
router.post('/register', registerValidation, validate, authController.register);
router.post('/signup', registerValidation, validate, authController.register); // Alias for frontend
router.post('/login', loginValidation, validate, authController.login);

// Protected routes
router.get('/me', protect, authController.getProfile); // Alias for frontend
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, authController.updateProfile);
router.put('/change-password', protect, authController.changePassword);
router.post('/logout', protect, authController.logout);
router.post('/refresh', protect, authController.refreshToken);

module.exports = router;
