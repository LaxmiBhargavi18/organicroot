import { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../../utils/api';

export default function AgentLogin() {
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState(1);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [codeInfo, setCodeInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setDbUser } = useAuth();
  const navigate = useNavigate();

  // Step 1 — Verify code
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/agent/verify-code', { code });
      setCodeInfo(res.data);
      setIsFirstTime(!res.data.hasAgent);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — Login or Register
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isFirstTime) {
        // First time — create Firebase account
        await createUserWithEmailAndPassword(auth, email, password);
        const res = await API.post('/agent/register', { code, name, phone });
        setDbUser(res.data.user);
      } else {
        // Returning agent — login
        await signInWithEmailAndPassword(auth, email, password);
        const res = await API.get('/auth/me');
        setDbUser(res.data.user);
      }
      navigate('/agent/dashboard');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email already registered.');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Wrong email or password.');
      } else {
        setError(err.response?.data?.error || err.message || 'Failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-800">🌿 AgriEssence</h1>
          <p className="text-amber-600 mt-1 font-semibold">Agent Portal</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* STEP 1 — Enter Code */}
        {step === 1 && (
          <form onSubmit={handleVerifyCode} className="space-y-5">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">🔐</div>
              <p className="text-gray-600 text-sm">
                Enter your agent access code to continue
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Access Code
              </label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. AGENT001"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-gray-50 font-mono text-center text-lg tracking-widest"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify Code →'}
            </button>
          </form>
        )}

        {/* STEP 2 — Login or Register */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Back
            </button>

            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm text-amber-700 font-semibold">
              {isFirstTime ? '👋 First time login — create your account' : '👋 Welcome back!'}
            </div>

            {isFirstTime && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-gray-50"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@email.com"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-gray-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isFirstTime ? 'Create Account →' : 'Login →'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
