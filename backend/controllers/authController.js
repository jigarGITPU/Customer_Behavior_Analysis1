const crypto = require('crypto');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { validationResult } = require('express-validator');

const formatUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  username: user.username,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: 'lax'
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: formatUser(user)
    });
};

exports.register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { fullName, email, password, username, phone } = req.body;
  const normalizedEmail = email.toLowerCase();
  const normalizedUsername = username.toLowerCase();

  const [emailExists, usernameExists] = await Promise.all([
    User.findOne({ email: normalizedEmail }),
    User.findOne({ username: normalizedUsername })
  ]);

  if (emailExists) {
    return res.status(400).json({ success: false, message: 'Email already exists' });
  }

  if (usernameExists) {
    return res.status(400).json({ success: false, message: 'Username already exists' });
  }

  const user = await User.create({
    fullName,
    email: normalizedEmail,
    password,
    username: normalizedUsername,
    phone
  });

  sendTokenResponse(user, 201, res);
});

exports.login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { identifier, email, username, password } = req.body;
  const loginValue = (identifier || email || username || '').trim();

  if (!loginValue || !password) {
    return res.status(400).json({ success: false, message: 'Please provide an email/username and password' });
  }

  const query = loginValue.includes('@')
    ? { email: loginValue.toLowerCase() }
    : { username: loginValue.toLowerCase() };

  const user = await User.findOne(query).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  sendTokenResponse(user, 200, res);
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    data: formatUser(user)
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const fieldsToUpdate = {};

  if (req.body.fullName !== undefined) fieldsToUpdate.fullName = req.body.fullName;
  if (req.body.phone !== undefined) fieldsToUpdate.phone = req.body.phone;

  if (req.body.email !== undefined) {
    const normalizedEmail = req.body.email.toLowerCase();
    const emailOwner = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user.id } });
    if (emailOwner) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    fieldsToUpdate.email = normalizedEmail;
  }

  if (req.body.username !== undefined) {
    const normalizedUsername = req.body.username.toLowerCase();
    const usernameOwner = await User.findOne({ username: normalizedUsername, _id: { $ne: req.user.id } });
    if (usernameOwner) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }
    fieldsToUpdate.username = normalizedUsername;
  }

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: formatUser(user)
  });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.matchPassword(req.body.currentPassword))) {
    return res.status(401).json({ success: false, message: 'Password is incorrect' });
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a file' });
  }

  const avatarPath = `/uploads/${req.file.filename}`;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar: avatarPath },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    data: formatUser(user)
  });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });

  if (!user) {
    return res.status(404).json({ success: false, message: 'There is no user with that email' });
  }

  const resetToken = crypto.randomBytes(20).toString('hex');

  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Password reset token generated',
    resetToken
  });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto.createHash('sha256').update(req.params.resetToken).digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid token' });
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});

exports.logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
    sameSite: 'lax'
  });

  res.status(200).json({
    success: true,
    message: 'Logged out'
  });
});
