const express = require('express');
const {
  registerUser,
  loginUser,
  googleAuth,
  getAuthConfig,
  getCurrentUser,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/config', getAuthConfig);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleAuth);
router.get('/me', protect, getCurrentUser);

module.exports = router;
