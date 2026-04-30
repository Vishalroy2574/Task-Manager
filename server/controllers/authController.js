const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Joi = require('joi');
const {
  RESERVED_ADMIN,
  isReservedAdminEmail,
  syncReservedAdminUser
} = require('../services/adminAccount');

// Validation schemas
const signupSchema = Joi.object({
  name: Joi.string().required().max(50),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

exports.signup = async (req, res) => {
  try {
    const { error, value } = signupSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    value.email = value.email.toLowerCase();

    if (isReservedAdminEmail(value.email)) {
      return res.status(403).json({
        message: 'This email is reserved for the system admin account'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email: value.email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create new user
    const user = new User({
      ...value,
      role: 'member'
    });
    await user.save();

    const token = generateToken(user);
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    value.email = value.email.toLowerCase();

    // Find user
    const user = await User.findOne({ email: value.email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (isReservedAdminEmail(user.email)) {
      await syncReservedAdminUser(user, { ensurePassword: true });
    }

    // Verify password
    const isPasswordValid = await user.matchPassword(value.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.status(200).json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    let user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (isReservedAdminEmail(user.email)) {
      user = await syncReservedAdminUser(user);
    }
    res.status(200).json(user.toJSON());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, avatar, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    res.status(200).json({ message: 'Profile updated', user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
