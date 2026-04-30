const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isReservedAdminEmail, syncReservedAdminUser } = require('../services/adminAccount');

exports.authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch user from database
    let user = await User.findById(decoded.id).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (isReservedAdminEmail(user.email)) {
      user = await syncReservedAdminUser(user);
    }
    
    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    };
    req.userObj = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token', error: error.message });
  }
};

exports.authorize = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};

exports.adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only admins can perform this action' });
  }
  next();
};
