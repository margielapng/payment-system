import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Please provide your full name.'],
    trim: true,
    maxlength: [100, 'Full name must not exceed 100 characters.']
  },
  username: {
    type: String,
    required: [true, 'Please choose a username.'],
    unique: true,
    trim: true,
    lowercase: true,
    minlength: [3, 'Username must contain at least 3 characters.'],
    maxlength: [30, 'Username must not exceed 30 characters.']
  },
  idNumber: {
    type: String,
    required: [true, 'Please enter your ID number.'],
    unique: true,
    trim: true
  },
  accountNumber: {
    type: String,
    required: [true, 'Please enter your account number.'],
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Please create a password.'],
    minlength: [8, 'Password must contain at least 8 characters.'],
    select: false
  },
  role: {
    type: String,
    enum: ['customer', 'employee'],
    default: 'customer'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS));
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// check if account is locked
userSchema.methods.isLocked = function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// increment login attempts
userSchema.methods.incLoginAttempts = function() {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };
  const maxAttempts = 5;
  const lockTime = 30 * 60 * 1000; // 30 minutes

  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked()) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }

  return this.updateOne(updates);
};

// Reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

const User = mongoose.model('User', userSchema);

export default User;