import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function FarmerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const { dbUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get('/farmer/dashboard');
      setDashboard(res.data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">🌾</div>
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    </div>
  );

  // No farmer profile yet
  if (!dashboard?.farmer) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow p-8 text-center max-w-md">
          <div className="text-5xl mb-4">🌾</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Complete Your Profile
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            You need to complete your farmer profile before you can start selling.
          </p>
          <Link
            to="/farmer/register"
            className="block bg-green-700 text-white py-3 rounded-xl font-bold hover:bg-green-800 transition"
          >
            Complete Profile →
          </Link>
        </div>
      </div>
    );
  }

  const { farmer, stats, recentOrders, transactions } = dashboard;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 text-sm">
            👋 {dbUser?.name}
          </span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-700 font-semibold"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* Verification Status */}
        {farmer.verifyStatus !== 'APPROVED' && (
          <div className={`rounded-xl p-4 mb-6 ${
            farmer.verifyStatus === 'PENDING' || farmer.verifyStatus === 'AGENT_REQUESTED'
              ? 'bg-amber-50 border border-amber-200 text-amber-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {farmer.verifyStatus === 'PENDING' && '⏳ Your profile is under review. You can add products once approved.'}
            {farmer.verifyStatus === 'AGENT_REQUESTED' && '🧑‍💼 An agent will visit your farm soon for verification.'}
            {farmer.verifyStatus === 'REJECTED' && '❌ Your verification was rejected. Please contact support.'}
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow p-5 text-center">
            <p className="text-3xl font-bold text-green-700">{stats.totalProducts}</p>
            <p className="text-gray-500 text-sm mt-1">Products</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5 text-center">
            <p className="text-3xl font-bold text-green-700">{stats.totalOrders}</p>
            <p className="text-gray-500 text-sm mt-1">Orders</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5 text-center">
            <p className="text-3xl font-bold text-green-700">
              ₹{stats.totalRevenue.toFixed(0)}
            </p>
            <p className="text-gray-500 text-sm mt-1">Revenue</p>
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {['products', 'orders', 'transactions'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-semibold text-sm capitalize transition ${
                activeTab === tab
                  ? 'border-b-2 border-green-700 text-green-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <ProductsTab
            farmerId={farmer.id}
            verifyStatus={farmer.verifyStatus}
          />
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {recentOrders.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-2">📦</div>
                <p>No orders yet</p>
              </div>
            ) : recentOrders.map(item => (
              <div key={item.id} className="bg-white rounded-xl shadow p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-800">
                      {item.product?.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {item.quantityKg} kg × ₹{item.pricePerKg}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Customer: {item.order?.customer?.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-700">₹{item.subtotal}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      item.order?.status === 'DELIVERED'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {item.order?.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TRANSACTIONS TAB */}
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-2">💰</div>
                <p>No transactions yet</p>
              </div>
            ) : transactions.map(txn => (
              <div key={txn.id} className="bg-white rounded-xl shadow p-5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800">Sale</p>
                  <p className="text-xs text-gray-400">
                    {new Date(txn.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-700">₹{txn.amount}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    txn.status === 'completed'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {txn.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

// ── PRODUCTS TAB COMPONENT ─────────────────────
function ProductsTab({ farmerId, verifyStatus }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/farmer/products');
      setProducts(res.data.products);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Add Product Button */}
      {verifyStatus === 'APPROVED' && (
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-6 bg-green-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-800 transition"
        >
          {showForm ? '✕ Cancel' : '+ Add Product'}
        </button>
      )}

      {/* Add Product Form */}
      {showForm && (
        <AddProductForm
          onSuccess={() => { setShowForm(false); fetchProducts(); }}
        />
      )}

      {/* Products List */}
      {loading ? (
        <p className="text-gray-400 text-center py-8">Loading...</p>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">🌾</div>
          <p>No products yet</p>
          {verifyStatus !== 'APPROVED' && (
            <p className="text-sm mt-2">Get verified first to add products</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {products.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-gray-800">{p.name}</p>
                  <p className="text-sm text-gray-500">{p.category}</p>
                  <p className="text-green-700 font-semibold mt-1">
                    ₹{p.pricePerKg}/kg
                  </p>
                  <p className="text-xs text-gray-400">
                    Stock: {p.stockKg} kg
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  p.isActive
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {p.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── ADD PRODUCT FORM ───────────────────────────
function AddProductForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: '', category: '', description: '',
    pricePerKg: '', stockKg: '', unit: 'kg',
    harvestDate: '', shelfLife: ''
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const CATEGORIES = [
    'Rice', 'Wheat', 'Millets', 'Pulses',
    'Spices', 'Oils', 'Others'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v) formData.append(k, v);
      });
      if (image) formData.append('image', image);

      await API.post('/farmer/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6 space-y-4">
      <h3 className="font-bold text-green-800">Add New Product</h3>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-lg">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Product Name *
          </label>
          <input
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Organic Rice"
            required
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Category *
          </label>
          <select
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
            required
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
          >
            <option value="">Select category</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          placeholder="Describe your product..."
          rows={2}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Price per kg (₹) *
          </label>
          <input
            type="number"
            value={form.pricePerKg}
            onChange={e => setForm({ ...form, pricePerKg: e.target.value })}
            placeholder="e.g. 120"
            required
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Stock (kg) *
          </label>
          <input
            type="number"
            value={form.stockKg}
            onChange={e => setForm({ ...form, stockKg: e.target.value })}
            placeholder="e.g. 100"
            required
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Harvest Date
          </label>
          <input
            type="date"
            value={form.harvestDate}
            onChange={e => setForm({ ...form, harvestDate: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Shelf Life
          </label>
          <input
            value={form.shelfLife}
            onChange={e => setForm({ ...form, shelfLife: e.target.value })}
            placeholder="e.g. 6 months"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Product Image
        </label>
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={e => setImage(e.target.files[0])}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-700 text-white py-3 rounded-xl font-bold hover:bg-green-800 transition disabled:opacity-50"
      >
        {loading ? 'Adding...' : 'Add Product ✓'}
      </button>
    </form>
  );
}