const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/auth');

const signToken = (userId) =>
  jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || '',
  authProvider: user.authProvider,
});

// POST /api/auth/register
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required',
      });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required',
      });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      authProvider: 'local',
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.password) {
      return res.status(400).json({
        success: false,
        message:
          'This account was created with Google. Please click "Continue with Google".',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/google
const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;
    const googleClientId = process.env.GOOGLE_CLIENT_ID;

    if (
      !googleClientId ||
      googleClientId === 'your_google_oauth_client_id'
    ) {
      return res.status(503).json({
        success: false,
        message:
          'Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID in server/.env.',
      });
    }

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential token is missing',
      });
    }

    const client = new OAuth2Client(googleClientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(400).json({
        success: false,
        message: 'Could not read email from Google account',
      });
    }

    const { sub: googleId, email, name, picture } = payload;
    const normalizedEmail = email.toLowerCase();

    let user = await User.findOne({
      $or: [{ googleId }, { email: normalizedEmail }],
    });

    if (user) {
      let updated = false;
      if (!user.googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.avatar && picture) {
        user.avatar = picture;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    } else {
      user = await User.create({
        name: name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        googleId,
        avatar: picture || '',
        authProvider: 'google',
      });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Signed in with Google',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    if (
      error.message &&
      (error.message.includes('Token') || error.message.includes('audience'))
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Google sign-in token. Please try again.',
      });
    }
    next(error);
  }
};

const isValidGoogleClientId = (val) => {
  const id = (val || '').trim();
  return (
    Boolean(id) &&
    id !== 'your_google_oauth_client_id' &&
    !id.includes('your-copied-id') &&
    !id.startsWith('GOOGLE_CLIENT_ID=')
  );
};

// GET /api/auth/config
const getAuthConfig = async (req, res) => {
  const rawId = process.env.GOOGLE_CLIENT_ID || '';
  const googleClientId = isValidGoogleClientId(rawId) ? rawId.trim() : '';

  res.status(200).json({
    success: true,
    googleClientId,
  });
};

// GET /api/auth/me
const getCurrentUser = async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
};

module.exports = {
  registerUser,
  loginUser,
  googleAuth,
  getAuthConfig,
  getCurrentUser,
};
