import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { paymentAPI } from '../services/apiClient';
import { validateField, sanitizeInput } from '../utils/validation';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('new-payment');
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    amount: '',
    currency: 'USD',
    provider: 'SWIFT',
    payeeAccountNumber: '',
    payeeAccountName: '',
    payeeBankName: '',
    swiftCode: '',
  });

  const currencies = useMemo(() => ['USD', 'EUR', 'GBP', 'ZAR', 'JPY', 'AUD', 'CAD', 'CHF'], []);

  useEffect(() => {
    if (activeTab === 'my-payments') {
      fetchPayments();
    }
  }, [activeTab]);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await paymentAPI.getMyPayments();
      setPayments(response.data.payments);
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitized = sanitizeInput(value);

    if (name === 'swiftCode') sanitized = sanitized.toUpperCase();

    setFormData((prev) => ({ ...prev, [name]: sanitized }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    Object.entries(formData).forEach(([field, val]) => {
      if (field !== 'provider') {
        const error = validateField(field, val);
        if (error) newErrors[field] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitLoading(true);
    setSuccessMessage('');
    setErrors({});

    try {
      await paymentAPI.create(formData);
      setSuccessMessage('Payment submitted successfully! It will be reviewed by our staff.');
      setFormData({
        amount: '',
        currency: 'USD',
        provider: 'SWIFT',
        payeeAccountNumber: '',
        payeeAccountName: '',
        payeeBankName: '',
        swiftCode: '',
      });
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Error submitting payment' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getStatusBadge = useCallback((status) => {
    const badges = {
      pending: 'badge-warning',
      verified: 'badge-info',
      submitted: 'badge-success',
      completed: 'badge-success',
      rejected: 'badge-error',
    };
    return badges[status] || 'badge-ghost';
  }, []);

  return (
    <div className="min-h-screen bg-base-200">
      {/* Navbar */}
      <nav className="navbar bg-base-100 shadow-lg">
        <div className="flex-1">
          <a className="btn btn-ghost normal-case text-xl" href="/">
            🏦 International Bank - Customer Portal
          </a>
        </div>
        <div className="flex-none gap-2">
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost cursor-pointer" aria-haspopup="true">
              <div className="flex items-center gap-2">
                <div className="avatar placeholder">
                  <div className="bg-primary text-primary-content rounded-full w-10 h-10 flex items-center justify-center">
                    <span className="text-xl">{user?.fullName?.charAt(0) || 'U'}</span>
                  </div>
                </div>
                <span className="hidden md:inline">{user?.fullName}</span>
              </div>
            </label>
            <ul
              tabIndex={0}
              className="mt-3 p-2 shadow menu menu-compact dropdown-content bg-base-100 rounded-box w-52"
              role="menu"
              aria-label="User menu"
            >
              <li className="menu-title" aria-disabled="true">
                <span>Account: {user?.accountNumber}</span>
              </li>
              <li>
                <button type="button" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8" role="main">
        <div className="tabs tabs-boxed mb-6" role="tablist" aria-label="Dashboard tabs">
          <button
            className={`tab ${activeTab === 'new-payment' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('new-payment')}
            role="tab"
            aria-selected={activeTab === 'new-payment'}
            tabIndex={activeTab === 'new-payment' ? 0 : -1}
          >
            New Payment
          </button>
          <button
            className={`tab ${activeTab === 'my-payments' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('my-payments')}
            role="tab"
            aria-selected={activeTab === 'my-payments'}
            tabIndex={activeTab === 'my-payments' ? 0 : -1}
          >
            My Payments
          </button>
        </div>

        {/* New Payment Form */}
        {activeTab === 'new-payment' && (
          <section aria-labelledby="new-payment-title" tabIndex={0}>
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 id="new-payment-title" className="card-title text-2xl mb-4">
                  Create International Payment
                </h2>

                {successMessage && (
                  <div className="alert alert-success mb-4" role="alert">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="stroke-current shrink-0 h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>{successMessage}</span>
                  </div>
                )}

                {errors.general && (
                  <div className="alert alert-error mb-4" role="alert">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="stroke-current shrink-0 h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>{errors.general}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="form-control">
                      <label htmlFor="amount" className="label">
                        <span className="label-text font-semibold">Amount</span>
                      </label>
                      <input
                        type="text"
                        id="amount"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        className={`input input-bordered ${errors.amount ? 'input-error' : ''}`}
                        placeholder="0.00"
                        required
                        aria-invalid={errors.amount ? 'true' : 'false'}
                        aria-describedby={errors.amount ? 'amount-error' : undefined}
                      />
                      {errors.amount && (
                        <label id="amount-error" className="label" role="alert">
                          <span className="label-text-alt text-error">{errors.amount}</span>
                        </label>
                      )}
                    </div>

                    <div className="form-control">
                      <label htmlFor="currency" className="label">
                        <span className="label-text font-semibold">Currency</span>
                      </label>
                      <select
                        id="currency"
                        name="currency"
                        value={formData.currency}
                        onChange={handleChange}
                        className="select select-bordered"
                        required
                      >
                        {currencies.map((curr) => (
                          <option key={curr} value={curr}>
                            {curr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold">Provider</span>
                    </label>
                    <input
                      type="text"
                      value="SWIFT"
                      className="input input-bordered"
                      disabled
                      aria-disabled="true"
                    />
                    <label className="label">
                      <span className="label-text-alt">Only SWIFT is supported</span>
                    </label>
                  </div>

                  <div className="divider">Payee Information</div>

                  {[
                    { name: 'payeeAccountName', label: 'Payee Account Name', placeholder: 'Full name of account holder' },
                    { name: 'payeeAccountNumber', label: 'Payee Account Number', placeholder: 'Account number' },
                    { name: 'payeeBankName', label: 'Payee Bank Name', placeholder: 'Bank name' },
                    { name: 'swiftCode', label: 'SWIFT Code', placeholder: 'AAAABBCCXXX', maxLength: 11, description: '8 or 11 characters (e.g., ABNANL2A or ABNANL2AXXX)' },
                  ].map(({ name, label, placeholder, maxLength, description }) => (
                    <div className="form-control" key={name}>
                      <label htmlFor={name} className="label">
                        <span className="label-text font-semibold">{label}</span>
                      </label>
                      <input
                        type="text"
                        id={name}
                        name={name}
                        value={formData[name]}
                        onChange={handleChange}
                        className={`input input-bordered ${errors[name] ? 'input-error' : ''}`}
                        placeholder={placeholder}
                        maxLength={maxLength}
                        required
                        aria-invalid={errors[name] ? 'true' : 'false'}
                        aria-describedby={errors[name] ? `${name}-error` : undefined}
                      />
                      {errors[name] && (
                        <label id={`${name}-error`} className="label" role="alert">
                          <span className="label-text-alt text-error">{errors[name]}</span>
                        </label>
                      )}
                      {description && (
                        <label className="label">
                          <span className="label-text-alt">{description}</span>
                        </label>
                      )}
                    </div>
                  ))}

                  <div className="card-actions justify-end mt-6">
                    <button
                      type="submit"
                      className={`btn btn-primary btn-lg ${submitLoading ? 'loading' : ''}`}
                      disabled={submitLoading}
                    >
                      {submitLoading ? 'Processing...' : 'Pay Now'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* My Payments Tab */}
        {activeTab === 'my-payments' && (
          <section aria-labelledby="my-payments-title" tabIndex={0}>
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 id="my-payments-title" className="card-title text-2xl mb-4">
                  My Payment History
                </h2>

                {loading ? (
                  <div className="flex justify-center py-8" role="status" aria-live="polite">
                    <span className="loading loading-spinner loading-lg" aria-label="Loading"></span>
                  </div>
                ) : payments.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-lg text-base-content/60">No payments found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table table-zebra w-full" role="table" aria-describedby="my-payments-title">
                      <thead>
                        <tr>
                          <th scope="col">Date</th>
                          <th scope="col">Amount</th>
                          <th scope="col">Currency</th>
                          <th scope="col">Payee</th>
                          <th scope="col">SWIFT Code</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((payment) => (
                          <tr key={payment._id}>
                            <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                            <td>{payment.amount.toFixed(2)}</td>
                            <td>{payment.currency}</td>
                            <td>
                              <div className="font-semibold">{payment.payeeAccountName}</div>
                              <div className="text-sm opacity-50">{payment.payeeBankName}</div>
                            </td>
                            <td className="font-mono">{payment.swiftCode}</td>
                            <td>
                              <span className={`badge ${getStatusBadge(payment.status)}`}>
                                {payment.status.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default CustomerDashboard;
