import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required.']
  },
  amount: {
    type: Number,
    required: [true, 'Please specify the payment amount.'],
    min: [0.01, 'Payment amount must be greater than 0.']
  },
  currency: {
    type: String,
    required: [true, 'Please specify the currency.'],
    enum: ['USD', 'EUR', 'GBP', 'ZAR', 'JPY', 'AUD', 'CAD', 'CHF'],
    uppercase: true
  },
  provider: {
    type: String,
    required: [true, 'Please specify the payment provider.'],
    enum: ['SWIFT'],
    default: 'SWIFT'
  },
  payeeAccountNumber: {
    type: String,
    required: [true, 'Please enter the payee’s account number.'],
    trim: true
  },
  payeeAccountName: {
    type: String,
    required: [true, 'Please enter the payee’s account name.'],
    trim: true
  },
  payeeBankName: {
    type: String,
    required: [true, 'Please enter the payee’s bank name.'],
    trim: true
  },
  swiftCode: {
    type: String,
    required: [true, 'Please enter the SWIFT code.'],
    uppercase: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'submitted', 'completed', 'rejected'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  },
  submittedAt: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes must not exceed 500 characters.']
  }
}, {
  timestamps: true
});

// index for efficient queries
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
