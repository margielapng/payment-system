// Regular expression patterns for strict input validation (whitelist approach)
export const patterns = {
  // Username: allows lowercase letters, numbers, underscores; must start with a letter; length 3–30
  username: /^[a-z][a-z0-9_]{2,29}$/,

  // password: must contain at least 8 characters,
  // one uppercase, one lowercase, one number, and one special character
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/,

  // South African ID: exactly 13 digits
  idNumber: /^[0-9]{13}$/,

  // Account number: 10 to 16 digits
  accountNumber: /^[0-9]{10,16}$/,

  // SWIFT/BIC code: standard format, 8 or 11 characters
  swiftCode: /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/,

  // Full name: allows letters, spaces, apostrophes, and hyphens (2–100 chars)
  fullName: /^[A-Za-z\s'-]{2,100}$/,

  // Amount: numeric, up to two decimal places
  amount: /^\d+(\.\d{1,2})?$/,

  // currency: ISO 4217 whitelist
  currency: /^(USD|EUR|GBP|ZAR|JPY|AUD|CAD|CHF)$/,

  // Bank name: allows letters, numbers, spaces, ampersands, and hyphens
  bankName: /^[A-Za-z0-9\s&'-]{2,100}$/
};

// generic input validator
export const validateInput = (input, pattern) => {
  if (typeof input !== 'string') return false;
  return pattern.test(input.trim());
};

// basic sanitizer to strip HTML tags and trim spaces
export const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>]/g, '');
};
