import Payment from '../models/Payment.js';
import User from '../models/User.js';

// Regex validation patterns
const validators = {
  swiftCode: /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/,
  accountNumber: /^[0-9]{8,20}$/,
  amount: /^(?!0(\.0{1,2})?$)\d{1,12}(\.\d{1,2})?$/,
  name: /^[a-zA-Z\s'.-]{2,50}$/,
  bankName: /^[a-zA-Z\s'.-]{2,100}$/
};

const validatePaymentInput = (data) => {
  const allowedFields = [
    'amount', 'currency', 'provider',
    'payeeAccountNumber', 'payeeAccountName',
    'payeeBankName', 'swiftCode'
  ];

  // Whitelist check
  const invalidFields = Object.keys(data).filter(
    key => !allowedFields.includes(key)
  );
  if (invalidFields.length > 0)
    throw new Error(`Invalid fields: ${invalidFields.join(', ')}`);

  if (!validators.amount.test(data.amount)) throw new Error('Invalid amount format');
  if (!validators.accountNumber.test(data.payeeAccountNumber)) throw new Error('Invalid account number');
  if (!validators.swiftCode.test(data.swiftCode)) throw new Error('Invalid SWIFT code');
  if (!validators.name.test(data.payeeAccountName)) throw new Error('Invalid account name');
  if (!validators.bankName.test(data.payeeBankName)) throw new Error('Invalid bank name');
};

// Create payment
export const createPayment = async (req, res) => {
  try {
    const {
      amount,
      currency,
      provider,
      payeeAccountNumber,
      payeeAccountName,
      payeeBankName,
      swiftCode
    } = req.body;

    validatePaymentInput(req.body);

    const payment = await Payment.create({
      userId: req.user.id,
      amount,
      currency,
      provider,
      payeeAccountNumber,
      payeeAccountName,
      payeeBankName,
      swiftCode,
      status: 'pending'
    });

    res.status(201).json({ success: true, payment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Error creating payment' });
  }
};

// Get user's payments
export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json({ success: true, count: payments.length, payments });
  } catch {
    res.status(500).json({ success: false, message: 'Error fetching payments' });
  }
};

// Admin: get all payments
export const getAllPayments = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const payments = await Payment.find(filter)
      .populate('userId', 'fullName accountNumber')
      .populate('verifiedBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({ success: true, count: payments.length, payments });
  } catch {
    res.status(500).json({ success: false, message: 'Error fetching payments' });
  }
};

// Verify payment
export const verifyPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.status !== 'pending')
      return res.status(400).json({ success: false, message: 'Payment already processed' });

    payment.status = 'verified';
    payment.verifiedBy = req.user.id;
    payment.verifiedAt = Date.now();
    await payment.save();

    res.status(200).json({ success: true, payment });
  } catch {
    res.status(500).json({ success: false, message: 'Error verifying payment' });
  }
};

// Submit verified payments to SWIFT
export const submitToSwift = async (req, res) => {
  try {
    const { paymentIds } = req.body;
    if (!Array.isArray(paymentIds) || paymentIds.length === 0)
      return res.status(400).json({ success: false, message: 'No payment IDs provided' });

    const payments = await Payment.find({
      _id: { $in: paymentIds },
      status: 'verified'
    });

    if (payments.length === 0)
      return res.status(400).json({ success: false, message: 'No verified payments found' });

    await Payment.updateMany(
      { _id: { $in: paymentIds }, status: 'verified' },
      { $set: { status: 'submitted', submittedAt: Date.now() } }
    );

    res.status(200).json({
      success: true,
      message: `${payments.length} payments submitted to SWIFT`,
      count: payments.length
    });
  } catch {
    res.status(500).json({ success: false, message: 'Error submitting payments to SWIFT' });
  }
};
