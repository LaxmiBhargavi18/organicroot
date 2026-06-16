import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { dbUser } = useAuth();

  const getDashboardLink = () => {
    if (!dbUser) return '/login';
    if (dbUser.role === 'FARMER') return '/farmer/dashboard';
    if (dbUser.role === 'AGENT') return '/agent/dashboard';
    return '/dashboard';
  };

  return (
    <div className="min-h-screen bg-green-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/shop" className="text-gray-600 hover:text-green-700 font-medium">
            Shop
          </Link>
          {dbUser ? (
            <Link
              to={getDashboardLink()}
              className="bg-green-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-800 transition"
            >
              My Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="bg-green-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-800 transition"
            >
              Login
            </Link>
          )}
        </div>
      </nav>

      {/* HERO */}
      <div className="bg-green-800 text-white px-6 py-20 text-center">
        <h1 className="text-5xl font-bold mb-4">
          🌿 AgriEssence
        </h1>
        <p className="text-xl text-green-200 mb-2">
          Pure Grains. Real Farmers. Direct to You.
        </p>
        <p className="text-green-300 mb-8 max-w-xl mx-auto">
          Buy certified organic produce directly from verified Indian farmers.
          No middlemen. Fresh from the farm.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            to="/shop"
            className="bg-amber-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-amber-600 transition text-lg"
          >
            Shop Now 🛒
          </Link>
          <Link
            to="/register"
            className="bg-white text-green-800 px-8 py-3 rounded-xl font-bold hover:bg-green-50 transition text-lg"
          >
            Join as Farmer 🌾
          </Link>
        </div>
      </div>

      {/* ROLE CARDS */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center text-green-800 mb-10">
          Who are you?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Customer */}
          <div className="bg-white rounded-2xl shadow p-8 text-center hover:shadow-lg transition">
            <div className="text-5xl mb-4">🛒</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Customer</h3>
            <p className="text-gray-500 text-sm mb-6">
              Buy fresh organic produce directly from verified farmers at fair prices.
            </p>
            <Link
              to="/register"
              className="block bg-green-700 text-white py-2 rounded-lg font-semibold hover:bg-green-800 transition"
            >
              Start Shopping
            </Link>
          </div>

          {/* Farmer */}
          <div className="bg-white rounded-2xl shadow p-8 text-center hover:shadow-lg transition">
            <div className="text-5xl mb-4">🌾</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Farmer</h3>
            <p className="text-gray-500 text-sm mb-6">
              Sell your organic produce directly to customers. Get fair prices for your hard work.
            </p>
            <Link
              to="/register"
              className="block bg-green-700 text-white py-2 rounded-lg font-semibold hover:bg-green-800 transition"
            >
              Join as Farmer
            </Link>
          </div>

          {/* Agent */}
          <div className="bg-white rounded-2xl shadow p-8 text-center hover:shadow-lg transition">
            <div className="text-5xl mb-4">🧑‍💼</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Field Agent</h3>
            <p className="text-gray-500 text-sm mb-6">
              Help verify farmers in your area and bring them into the digital marketplace.
            </p>
            <Link
              to="/agent-login"
              className="block bg-amber-600 text-white py-2 rounded-lg font-semibold hover:bg-amber-700 transition"
            >
              Agent Login
            </Link>
          </div>

        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="bg-white px-6 py-16">
        <h2 className="text-3xl font-bold text-center text-green-800 mb-10">
          How It Works
        </h2>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: '🌱', title: 'Farmer grows', desc: 'Certified organic produce grown with care' },
            { icon: '✅', title: 'Agent verifies', desc: 'Field agents verify farmer credentials' },
            { icon: '🛒', title: 'Customer orders', desc: 'Browse and order fresh produce online' },
            { icon: '🚚', title: 'Direct delivery', desc: 'Fresh from farm to your doorstep' },
          ].map((step, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="text-4xl mb-3">{step.icon}</div>
              <div className="w-8 h-8 bg-green-700 text-white rounded-full flex items-center justify-center font-bold mb-3">
                {i + 1}
              </div>
              <h4 className="font-bold text-gray-800 mb-1">{step.title}</h4>
              <p className="text-gray-500 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <div className="bg-green-800 text-green-200 text-center py-8 px-6">
        <p className="text-lg font-bold text-white mb-1">🌿 AgriEssence</p>
        <p className="text-sm">Connecting farmers directly to customers across India</p>
      </div>

    </div>
  );
}
