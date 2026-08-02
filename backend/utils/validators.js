const { check } = require('express-validator');

const phoneRegex = /^\+?[0-9()\-\s]{7,20}$/;
const usernameRegex = /^[a-zA-Z0-9._-]{3,30}$/;

exports.registerValidation = [
  check('fullName', 'Name is required').trim().notEmpty(),
  check('username', 'Username must be 3-30 characters and use only letters, numbers, dots, underscores, or hyphens')
    .trim()
    .matches(usernameRegex),
  check('email', 'Please include a valid email').trim().isEmail().normalizeEmail(),
  check('phone', 'Please include a valid phone number').trim().matches(phoneRegex),
  check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  check('confirmPassword', 'Passwords do not match').custom((value, { req }) => value === req.body.password)
];

exports.loginValidation = [
  check('password', 'Password is required').trim().notEmpty(),
  check('identifier', 'Email or username is required').optional().trim().notEmpty(),
  check('email').optional().trim().notEmpty(),
  check('username').optional().trim().notEmpty(),
  check().custom((_, { req }) => {
    const hasIdentifier = Boolean(req.body.identifier || req.body.email || req.body.username);
    if (!hasIdentifier) {
      throw new Error('Email or username is required');
    }
    return true;
  })
];

exports.updateProfileValidation = [
  check('fullName', 'Name cannot be empty').optional().trim().notEmpty(),
  check('username', 'Username must be 3-30 characters and use only letters, numbers, dots, underscores, or hyphens')
    .optional()
    .trim()
    .matches(usernameRegex),
  check('email', 'Please include a valid email').optional().trim().isEmail().normalizeEmail(),
  check('phone', 'Please include a valid phone number').optional().trim().matches(phoneRegex)
];

exports.changePasswordValidation = [
  check('currentPassword', 'Current password is required').trim().notEmpty(),
  check('newPassword', 'Please enter a new password with 6 or more characters').isLength({ min: 6 }),
  check('confirmPassword', 'Passwords do not match').custom((value, { req }) => value === req.body.newPassword)
];

exports.datasetUploadValidation = [
  check('name', 'Dataset name is required').trim().notEmpty()
];
