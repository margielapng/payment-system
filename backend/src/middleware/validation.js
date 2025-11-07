import { body, validationResult } from 'express-validator';
import { patterns } from '../utils/validation.js';

// Centralized request validation handler
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// Validation rules for user login
export const loginValidation = [
  body('username')
    .trim()
    .matches(patterns.username)
    .withMessage('Username must start with a letter and contain only lowercase letters, numbers, or underscores.'),
  body('accountNumber')
    .trim()
    .matches(patterns.accountNumber)
    .withMessage('Account number must be 10 to 16 digits long.'),
  body('password')
    .notEmpty()
    .withMessage('Please enter your password.'),
  validateRequest
];

// Validation rules for payment creation
export const paymentValidation = [
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than zero.'),
  body('currency')
    .matches(patterns.currency)
    .withMessage('Unsupported currency. Use one of: USD, EUR, GBP, ZAR, JPY, AUD, CAD, CHF.'),
  body('provider')
    .equals('SWIFT')
    .withMessage('Payment provider must be SWIFT.'),
  body('payeeAccountNumber')
    .trim()
    .matches(patterns.accountNumber)
    .withMessage('Payee account number must be 10 to 16 digits long.'),
  body('payeeAccountName')
    .trim()
    .matches(patterns.fullName)
    .withMessage('Payee name may only contain letters, spaces, apostrophes, or hyphens.'),
  body('payeeBankName')
    .trim()
    .matches(patterns.bankName)
    .withMessage('Bank name may only contain letters, numbers, spaces, ampersands, or hyphens.'),
  body('swiftCode')
    .trim()
    .toUpperCase()
    .matches(patterns.swiftCode)
    .withMessage('SWIFT code must follow the 8–11 character format (e.g., ABCDZAJJ).'),
  validateRequest
];
