import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../utils/api';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await API.get(`/customer/orders/${id}`);
      setOrder(res.data.order);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const handleMarkDelivered = async () => {
    try {
      await API.patch(`/customer/orders/${id}/status`, {
        status: 'DELIVERED',
        description: 'Delivered — confirmed by customer'
      });
      fetchOrder();
    } catch {
      // handle
    }
  };

  const handleReview = async (productId) => {
    setSubmitting(true);
    try {
      await API.post('/customer/reviews', {
        orderId: id,
        productId,
        rating: review.rating,
        comment: review.comment
      });
      setReviewing(null);
      setReview({ rating: 5, comment: '' });
      setSuccess('Review submitted!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      // handle
    } finally {
      setSubmitting(false);
    }
  };

  const statusSteps = ['PLACED', 'CONFIRMED', 'PACKED', 'IN_TRANSIT', 'DELIVERED'];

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
        <div className="text-4xl mb-4">📦</div>
        <p className="text-gray-500">Loading order...</p>
      </div>
    </div>
  );

  if (!order) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500">Order not found</p>
        <Link to="/dashboard" className="text-green-700 font-semibold mt-4 block">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );

  const currentStep = statusSteps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </Link>
        <Link to="/dashboard" className="text-green-700 font-semibold hover:underline">
          ← My Orders
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">

        {/* Order Header */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Order #{order.id.slice(0, 8).toUpperCase()}
              </h1>
              <p className="text-sm text-gray-400">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor(order.status)}`}>
              {order.status}
            </span>
          </div>

          {/* Tracking Steps */}
          {order.status !== 'CANCELLED' && (
            <div className="flex items-center justify-between mt-4">
              {statusSteps.map((step, i) => (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      i <= currentStep
                        ? 'bg-green-700 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}>
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 text-center hidden md:block">
                      {step.replace('_', ' ')}
                    </p>
                  </div>
                  {i < statusSteps.length - 1 && (
                    <div className={`flex-1 h-1 mx-1 ${
                      i < currentStep ? 'bg-green-700' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
            ✅ {success}
          </div>
        )}

        {/* Order Items */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-bold text-gray-800 mb-4">Order Items</h2>
          <div className="space-y-4">
            {order.items?.map(item => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    {item.product?.image ? (
                      <img
                        src={`http://localhost:5000/uploads/${item.product.image}`}
                        alt={item.product.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-xl">🌾</span>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{item.product?.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.quantityKg}kg × ₹{item.pricePerKg}
                    </p>
                    <p className="text-xs text-gray-400">
                      by {item.farmer?.user?.name}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-700">₹{item.subtotal}</p>

                  {/* Review Button */}
                  {order.status === 'DELIVERED' && (
                    <button
                      onClick={() => setReviewing(item.productId)}
                      className="text-xs text-blue-600 hover:underline mt-1"
                    >
                      Write Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="border-t mt-4 pt-4 flex justify-between">
            <span className="font-bold text-gray-700">Total</span>
            <span className="font-bold text-green-700 text-lg">₹{order.totalAmount}</span>
          </div>
        </div>

        {/* Review Form */}
        {reviewing && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h3 className="font-bold text-gray-800 mb-4">Write a Review</h3>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setReview({ ...review, rating: star })}
                    className={`text-2xl ${star <= review.rating ? 'opacity-100' : 'opacity-30'}`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Comment
              </label>
              <textarea
                value={review.comment}
                onChange={e => setReview({ ...review, comment: e.target.value })}
                placeholder="Share your experience..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-green-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleReview(reviewing)}
                disabled={submitting}
                className="flex-1 bg-green-700 text-white py-3 rounded-xl font-bold hover:bg-green-800 transition disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button
                onClick={() => setReviewing(null)}
                className="px-6 py-3 border border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Delivery Address */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-bold text-gray-800 mb-2">Delivery Address</h2>
          <p className="text-gray-600 text-sm">{order.deliveryAddress}</p>
        </div>

        {/* Tracking Events */}
        {order.tracking?.length > 0 && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="font-bold text-gray-800 mb-4">Tracking History</h2>
            <div className="space-y-3">
              {order.tracking.map(event => (
                <div key={event.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-700 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-700 text-sm">{event.status}</p>
                    <p className="text-xs text-gray-500">{event.description}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(event.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mark as Delivered Button */}
        {order.status === 'IN_TRANSIT' && (
          <button
            onClick={handleMarkDelivered}
            className="w-full bg-green-700 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-800 transition"
          >
            ✅ Mark as Delivered
          </button>
        )}

      </div>
    </div>
  );
}