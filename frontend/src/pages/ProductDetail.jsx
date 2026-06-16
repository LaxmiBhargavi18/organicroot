import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';


export default function ProductDetail() {
  const { count } = useCart();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const { dbUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await API.get(`/public/products/${id}`);
        setProduct(res.data.product);
      } catch {
        // Product not found
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!dbUser) {
      navigate('/login');
      return;
    }
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">🌿</div>
        <p className="text-gray-500">Loading...</p>
      </div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">❌</div>
        <p className="text-gray-500">Product not found</p>
        <Link to="/shop" className="text-green-700 font-semibold mt-4 block">
          ← Back to Shop
        </Link>
      </div>
    </div>
  );

  const avgRating = product.reviews?.length
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
    : null;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/shop" className="text-green-700 font-semibold hover:underline">
            ← Back to Shop
          </Link>
          {dbUser && (
            <Link
              to="/checkout"
              className="relative bg-amber-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-amber-600 transition"
            >
              🛒 Cart
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </Link>
          )}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow overflow-hidden">

          <div className="md:flex">

            {/* Image */}
            <div className="bg-green-100 md:w-80 h-64 md:h-auto flex items-center justify-center flex-shrink-0">
              {product.image ? (
                <img
                  src={`http://localhost:5000/uploads/${product.image}`}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-8xl">🌾</span>
              )}
            </div>

            {/* Details */}
            <div className="p-8 flex-1">
              <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">
                {product.category}
              </span>

              <h1 className="text-2xl font-bold text-gray-800 mt-3 mb-1">
                {product.name}
              </h1>

              {avgRating && (
                <p className="text-sm text-gray-500 mb-3">
                  {'⭐'.repeat(Math.round(avgRating))} {avgRating.toFixed(1)} ({product.reviews.length} reviews)
                </p>
              )}

              {product.description && (
                <p className="text-gray-600 text-sm mb-4">{product.description}</p>
              )}

              {/* Farmer Info */}
              <div className="bg-green-50 rounded-xl p-4 mb-6">
                <p className="text-xs text-gray-500 mb-1">Sold by</p>
                <p className="font-bold text-green-800">
                  🌾 {product.farmer?.user?.name}
                </p>
                <p className="text-sm text-gray-500">
                  📍 {product.farmer?.village}, {product.farmer?.district}, {product.farmer?.state}
                </p>
              </div>

              {/* Price & Stock */}
              <div className="flex items-center gap-6 mb-6">
                <div>
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="text-3xl font-bold text-green-700">
                    ₹{product.pricePerKg}
                    <span className="text-base font-normal text-gray-500">/kg</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Available</p>
                  <p className="text-lg font-bold text-gray-700">
                    {product.stockKg} kg
                  </p>
                </div>
                {product.harvestDate && (
                  <div>
                    <p className="text-xs text-gray-500">Harvested</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {new Date(product.harvestDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                )}
              </div>

              {/* Quantity + Add to Cart */}
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-bold text-lg"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 font-semibold min-w-12 text-center">
                    {quantity} kg
                  </span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stockKg, q + 1))}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-bold text-lg"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className={`flex-1 py-3 rounded-xl font-bold transition ${
                    added
                      ? 'bg-green-500 text-white'
                      : 'bg-green-700 text-white hover:bg-green-800'
                  }`}
                >
                  {added ? '✅ Added to Cart!' : '🛒 Add to Cart'}
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* REVIEWS */}
        {product.reviews?.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Customer Reviews
            </h2>
            <div className="space-y-4">
              {product.reviews.map(review => (
                <div key={review.id} className="bg-white rounded-xl shadow p-5">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center font-bold text-green-700">
                      {review.customer?.name?.[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">
                        {review.customer?.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <span className="ml-auto">
                      {'⭐'.repeat(review.rating)}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-gray-600 text-sm">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
