import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function FarmerRegister() {
  const [step, setStep] = useState(1);
  const [verifyMethod, setVerifyMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { dbUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    village: '', mandal: '', district: '',
    state: '', pincode: '',
    certType: '', certNumber: '',
    bankName: '', bankAccount: '',
    bankIfsc: '', upiId: ''
  });
  const [certFile, setCertFile] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v) formData.append(k, v);
      });
      formData.append('verifyMethod', verifyMethod);
      if (certFile) formData.append('certFile', certFile);

      await API.post('/farmer/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      navigate('/farmer/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 px-4 py-8">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-800">🌾 Farmer Setup</h1>
          <p className="text-gray-500 mt-1">Complete your profile to start selling</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* STEP 1 — Verification Method */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              How would you like to verify?
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Choose how we can verify you are an organic farmer
            </p>

            <div className="space-y-4">

              <button
                onClick={() => { setVerifyMethod('CERTIFICATE'); setStep(2); }}
                className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition text-left"
              >
                <div className="text-3xl">📜</div>
                <div>
                  <div className="font-semibold text-gray-800">
                    Upload Certificate
                  </div>
                  <div className="text-sm text-gray-500">
                    Upload your organic farming certificate (PDF/Image)
                  </div>
                </div>
                <span className="ml-auto text-gray-400">›</span>
              </button>

              <button
                onClick={() => { setVerifyMethod('AGENT_VISIT'); setStep(2); }}
                className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition text-left"
              >
                <div className="text-3xl">🧑‍💼</div>
                <div>
                  <div className="font-semibold text-gray-800">
                    Request Agent Visit
                  </div>
                  <div className="text-sm text-gray-500">
                    A field agent will visit and verify your farm
                  </div>
                </div>
                <span className="ml-auto text-gray-400">›</span>
              </button>

            </div>
          </div>
        )}

        {/* STEP 2 — Farm Details */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-8 space-y-5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Back
            </button>

            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-700 font-semibold">
              {verifyMethod === 'CERTIFICATE' ? '📜 Certificate Verification' : '🧑‍💼 Agent Visit Requested'}
            </div>

            <h3 className="font-bold text-gray-700">Farm Location</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Village *
                </label>
                <input
                  name="village"
                  value={form.village}
                  onChange={handleChange}
                  placeholder="Village name"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Mandal
                </label>
                <input
                  name="mandal"
                  value={form.mandal}
                  onChange={handleChange}
                  placeholder="Mandal name"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  District *
                </label>
                <input
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="District"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  State *
                </label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Pincode *
              </label>
              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                placeholder="6 digit pincode"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
              />
            </div>

            {/* Certificate Upload */}
            {verifyMethod === 'CERTIFICATE' && (
              <>
                <h3 className="font-bold text-gray-700 pt-2">Certificate Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Certificate Type
                    </label>
                    <select
                      name="certType"
                      value={form.certType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                    >
                      <option value="">Select type</option>
                      <option value="NPOP">NPOP</option>
                      <option value="PGS">PGS</option>
                      <option value="NOP">NOP</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Certificate Number
                    </label>
                    <input
                      name="certNumber"
                      value={form.certNumber}
                      onChange={handleChange}
                      placeholder="Certificate number"
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Upload Certificate (PDF/Image)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={e => setCertFile(e.target.files[0])}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50"
                  />
                </div>
              </>
            )}

            {/* Payment Details */}
            <h3 className="font-bold text-gray-700 pt-2">Payment Details</h3>
            <p className="text-xs text-gray-500">
              How should we send your earnings?
            </p>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                UPI ID
              </label>
              <input
                name="upiId"
                value={form.upiId}
                onChange={handleChange}
                placeholder="yourname@upi"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  name="bankName"
                  value={form.bankName}
                  onChange={handleChange}
                  placeholder="Bank name"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  IFSC Code
                </label>
                <input
                  name="bankIfsc"
                  value={form.bankIfsc}
                  onChange={handleChange}
                  placeholder="IFSC code"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Bank Account Number
              </label>
              <input
                name="bankAccount"
                value={form.bankAccount}
                onChange={handleChange}
                placeholder="Account number"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 text-white py-3 rounded-xl font-bold hover:bg-green-800 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Complete Setup →'}
            </button>

          </form>
        )}

      </div>
    </div>
  );
}
