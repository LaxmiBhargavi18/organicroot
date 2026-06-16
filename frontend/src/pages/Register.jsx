import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';

export default function Register() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setDbUser } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Create Firebase account
      await createUserWithEmailAndPassword(auth, email, password);

      // Save to our database
      const res = await API.post('/auth/register', { name, phone, role });
      setDbUser(res.data.user);

      // Redirect based on role
      if (role === 'FARMER') navigate('/farmer/register');
      else navigate('/dashboard');

    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email already registered. Please login.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password must be at least 6 characters.');
      } else {
        setError(err.response?.data?.error || err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-800">🌿 AgriEssence</h1>
          <p className="text-green-600 mt-1">Create your account</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* STEP 1 — Role Selection */}
        {step === 1 && (
          <div>
            <p className="text-center font-semibold text-gray-700 mb-6">
              Who are you?
            </p>
            <div className="space-y-4">

              <button
                onClick={() => { setRole('CUSTOMER'); setStep(2); }}
                className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition text-left"
              >
                <div className="text-3xl">🛒</div>
                <div>
                  <div className="font-semibold text-gray-800">Customer</div>
                  <div className="text-sm text-gray-500">Browse and buy organic products</div>
                </div>
                <span className="ml-auto text-gray-400">›</span>
              </button>

              <button
                onClick={() => { setRole('FARMER'); setStep(2); }}
                className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition text-left"
              >
                <div className="text-3xl">🌾</div>
                <div>
                  <div className="font-semibold text-gray-800">Farmer</div>
                  <div className="text-sm text-gray-500">Sell your organic produce directly</div>
                </div>
                <span className="ml-auto text-gray-400">›</span>
              </button>

            </div>

            <div className="mt-6 text-center text-sm text-gray-500">
              Already registered?{' '}
              <Link to="/login" className="text-green-700 font-semibold hover:underline">
                Login here
              </Link>
            </div>
          </div>
        )}

        {/* STEP 2 — Details Form */}
        {step === 2 && (
          <form onSubmit={handleRegister} className="space-y-5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back
            </button>

            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-700 font-semibold mb-4">
              Registering as: {role === 'CUSTOMER' ? '🛒 Customer' : '🌾 Farmer'}
            </div>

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
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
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
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
              />
            </div>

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
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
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
                placeholder="Min 6 characters"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 text-white py-3 rounded-lg font-semibold hover:bg-green-800 transition disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}