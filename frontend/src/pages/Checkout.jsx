import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [address, setAddress] = useState('');
  const [upiLink, setUpiLink] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post('/customer/orders', {
        items: cart.map(item => ({
          productId: item.productId,
          quantityKg: item.quantityKg
        })),
        deliveryAddress: address,
        paymentMethod
      });

      setOrderId(res.data.order.id);
      setUpiLink(res.data.upiLink);
      setOrderPlaced(true);
      clearCart();

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  // Order Success Screen
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">
            Order Placed!
          </h2>
          <p className="text-gray-500 mb-6">
            Your order #{orderId.slice(0, 8).toUpperCase()} has been placed successfully.
          </p>

          {/* UPI Payment */}
          {paymentMethod === 'upi' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <p className="font-semibold text-amber-800 mb-3">
                💳 Complete your payment
              </p>
              
               <a href={upiLink}
                className="block w-full bg-amber-500 text-white py-3 rounded-xl font-bold hover:bg-amber-600 transition mb-2"
              >
                Pay ₹{total} via UPI
              </a>
              <p className="text-xs text-amber-600">
                Opens Google Pay, PhonePe, or Paytm
              </p>
            </div>
          )}

          {paymentMethod === 'cod' && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <p className="text-green-700 font-semibold">
                💵 Pay ₹{total} when your order arrives
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/orders/${orderId}`)}
              className="flex-1 bg-green-700 text-white py-3 rounded-xl font-bold hover:bg-green-800 transition"
            >
              Track Order →
            </button>
            <Link
              to="/shop"
              className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50 transition text-center"
            >
              Shop More
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart
  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">🛒</div>
          <p className="text-gray-500 mb-4">Your cart is empty</p>
          <Link
            to="/shop"
            className="bg-green-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-800 transition"
          >
            Go Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </Link>
        <Link to="/shop" className="text-green-700 font-semibold hover:underline">
          ← Back to Shop
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            ⚠️ {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">

          {/* LEFT — Order Summary */}
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="font-bold text-gray-800 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {cart.map(item => (
                <div key={item.productId} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-800">{item.productName}</p>
                    <p className="text-gray-400">
                      {item.quantityKg}kg × ₹{item.pricePerKg}
                    </p>
                    <p className="text-xs text-gray-400">
                      by {item.farmerName}
                    </p>
                  </div>
                  <p className="font-bold text-green-700">
                    ₹{(item.pricePerKg * item.quantityKg).toFixed(0)}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-green-700">₹{total.toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* RIGHT — Delivery & Payment */}
          <form onSubmit={handlePlaceOrder} className="space-y-5">

            {/* Delivery Address */}
            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="font-bold text-gray-800 mb-4">Delivery Address</h2>
              <textarea
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Enter your full delivery address..."
                rows={4}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 bg-gray-50"
              />
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="font-bold text-gray-800 mb-4">Payment Method</h2>
              <div className="space-y-3">

                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`w-full flex items-center gap-4 p-4 border-2 rounded-xl transition text-left ${
                    paymentMethod === 'upi'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <span className="text-2xl">💳</span>
                  <div>
                    <p className="font-semibold text-gray-800">UPI Payment</p>
                    <p className="text-xs text-gray-500">
                      Google Pay, PhonePe, Paytm
                    </p>
                  </div>
                  {paymentMethod === 'upi' && (
                    <span className="ml-auto text-green-600 font-bold">✓</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`w-full flex items-center gap-4 p-4 border-2 rounded-xl transition text-left ${
                    paymentMethod === 'cod'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <span className="text-2xl">💵</span>
                  <div>
                    <p className="font-semibold text-gray-800">Cash on Delivery</p>
                    <p className="text-xs text-gray-500">
                      Pay when your order arrives
                    </p>
                  </div>
                  {paymentMethod === 'cod' && (
                    <span className="ml-auto text-green-600 font-bold">✓</span>
                  )}
                </button>

              </div>
            </div>

            {/* Place Order Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-800 transition disabled:opacity-50"
            >
              {loading ? 'Placing Order...' : `Place Order • ₹${total.toFixed(0)}`}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}