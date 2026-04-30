const User = require('../models/User');
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$.{53}$/;

const RESERVED_ADMIN = {
  name: 'Vishal Admin',
  email: 'vishal2574@gmail.com',
  password: 'Admin@123'
};

const isReservedAdminEmail = (email = '') => email.toLowerCase() === RESERVED_ADMIN.email;

const syncReservedAdminUser = async (user, options = {}) => {
  if (!user || !isReservedAdminEmail(user.email)) {
    return user;
  }

  const { ensurePassword = false } = options;
  let hasChanges = false;

  if (user.role !== 'admin') {
    user.role = 'admin';
    hasChanges = true;
  }

  if (ensurePassword) {
    const passwordMatches = await user.matchPassword(RESERVED_ADMIN.password);
    if (!passwordMatches || !BCRYPT_HASH_PATTERN.test(user.password)) {
      user.password = RESERVED_ADMIN.password;
      hasChanges = true;
    }
  }

  if (hasChanges) {
    user.updatedAt = Date.now();
    await user.save();
  }

  return user;
};

const ensureReservedAdminAccount = async () => {
  await User.updateMany(
    {
      role: 'admin',
      email: { $ne: RESERVED_ADMIN.email }
    },
    {
      $set: {
        role: 'member',
        updatedAt: Date.now()
      }
    }
  );

  let adminUser = await User.findOne({ email: RESERVED_ADMIN.email }).select('+password');

  if (!adminUser) {
    adminUser = new User({
      ...RESERVED_ADMIN,
      role: 'admin'
    });

    await adminUser.save();
    console.log(`Reserved admin account created for ${RESERVED_ADMIN.email}`);
    return;
  }

  await syncReservedAdminUser(adminUser, { ensurePassword: true });
  console.log(`Reserved admin account verified for ${RESERVED_ADMIN.email}`);
};

module.exports = {
  RESERVED_ADMIN,
  ensureReservedAdminAccount,
  isReservedAdminEmail,
  syncReservedAdminUser
};
