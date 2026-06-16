import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { dbUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get('/customer/orders');
      setOrders(res.data.orders);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const statusColor = (status) => {
    const colors = {
      PLACED: 'bg-blue-100 text-blue-700',
      CONFIRMED: 'bg-amber-100 text-amber-700',
      PACKED: 'bg-purple-100 text-purple-700',
      IN_TRANSIT: 'bg-orange-100 text-orange-700',
      DELIVERED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">🛒</div>
        <p className="text-gray-500">Loading orders...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            to="/shop"
            className="text-green-700 font-semibold hover:underline text-sm"
          >
            Shop
          </Link>
          <span className="text-gray-600 text-sm">👋 {dbUser?.name}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-700 font-semibold"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-800">My Orders</h1>
          <Link
            to="/shop"
            className="bg-green-700 text-white px-5 py-2 rounded-xl font-semibold hover:bg-green-800 transition"
          >
            Shop Now 🛒
          </Link>
        </div>

        {/* Orders */}
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📦</div>
            <p className="text-gray-500 mb-4">No orders yet</p>
            <Link
              to="/shop"
              className="bg-green-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-800 transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-xl shadow p-5">

                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-bold text-gray-800">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${statusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                {/* Order Items */}
                <div className="space-y-2 mb-4">
                  {order.items?.map(item => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        🌾 {item.product?.name} × {item.quantityKg}kg
                      </span>
                      <span className="text-gray-600 font-semibold">
                        ₹{item.subtotal}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="border-t pt-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-green-700">
                      Total: ₹{order.totalAmount}
                    </p>
                    <p className="text-xs text-gray-400">
                      Payment: {order.paymentMethod.toUpperCase()} —{' '}
                      <span className={order.paymentStatus === 'PAID'
                        ? 'text-green-600' : 'text-amber-600'}>
                        {order.paymentStatus}
                      </span>
                    </p>
                  </div>
                  <Link
                    to={`/orders/${order.id}`}
                    className="text-sm text-green-700 font-semibold hover:underline"
                  >
                    View Details →
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}