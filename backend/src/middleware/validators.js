import { body, param } from 'express-validator';

export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const vehicleValidation = [
  body('vehicleNumber').trim().notEmpty().withMessage('Vehicle number is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('color').trim().notEmpty().withMessage('Color is required'),
  body('fuelType')
    .isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'])
    .withMessage('Invalid fuel type'),
  body('registrationYear')
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid registration year'),
  body('vehicleType')
    .isIn(['Car', 'Motorcycle', 'Truck', 'Bus', 'Van', 'SUV', 'Other'])
    .withMessage('Invalid vehicle type'),
];

export const messageValidation = [
  body('smartTagId').trim().notEmpty().withMessage('SmartTag ID is required'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 1000 })
    .withMessage('Message too long'),
  body('category')
    .isIn(['Parking Issue', 'Lights On', 'Window Open', 'Accident', 'Emergency', 'Other'])
    .withMessage('Invalid category'),
];

export const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters'),
];

export const mongoIdValidation = [
  param('id').isMongoId().withMessage('Invalid ID'),
];

export const smartTagValidation = [
  param('smartTagId').trim().notEmpty().withMessage('SmartTag ID is required'),
];
