import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';


const CATEGORIES = [
  'All', 'Rice', 'Wheat', 'Millets', 'Pulses',
  'Spices', 'Oils', 'Dry Fruits', 'Lentils', 'Others'
];

export default function Shop() {
  const { count } = useCart();
  const { dbUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category !== 'All') params.append('category', category);

      const res = await API.get(`/public/products?${params}`);
      setProducts(res.data.products);
    } catch {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
        </Link>
        <div className="flex items-center gap-4">
          {dbUser ? (
            <>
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
              <Link
                to="/dashboard"
                className="text-green-700 font-semibold hover:underline text-sm"
              >
                My Orders
              </Link>
            </>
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

      {/* SEARCH BAR */}
      <div className="bg-green-800 px-6 py-8">
        <h1 className="text-white text-2xl font-bold text-center mb-4">
          Fresh Organic Products
        </h1>
        <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search rice, wheat, vegetables..."
            className="flex-1 px-4 py-3 rounded-lg focus:outline-none"
          />
          <button
            type="submit"
            className="bg-amber-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-600 transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* CATEGORY FILTER */}
      <div className="bg-white shadow-sm px-6 py-3 overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                category === cat
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-green-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS */}
      <div className="max-w-6xl mx-auto px-6 py-8">

        {error && (
          <div className="text-red-600 text-center py-8">{error}</div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">🌿</div>
            <p className="text-gray-500">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-gray-500">No products found</p>
            <button
              onClick={() => { setSearch(''); setCategory('All'); }}
              className="mt-4 text-green-700 font-semibold hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

function ProductCard({ product }) {
  const stars = product.avgRating
    ? '⭐'.repeat(Math.round(product.avgRating))
    : '';

  return (
    <Link to={`/shop/${product.id}`}>
      <div className="bg-white rounded-xl shadow hover:shadow-md transition overflow-hidden">

        {/* Image */}
        <div className="bg-green-100 h-40 flex items-center justify-center">
          {product.image ? (
            <img
              src={`http://localhost:5000/uploads/${product.image}`}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-5xl">🌾</span>
          )}
        </div>

        {/* Details */}
        <div className="p-4">
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">
            {product.category}
          </span>
          <h3 className="font-bold text-gray-800 mt-2 mb-1">{product.name}</h3>
          <p className="text-xs text-gray-500 mb-2">
            by {product.farmer?.user?.name}
          </p>
          {stars && (
            <p className="text-xs mb-2">{stars} ({product.reviewCount})</p>
          )}
          <div className="flex items-center justify-between mt-3">
            <span className="text-green-700 font-bold">
              ₹{product.pricePerKg}/kg
            </span>
            <span className="text-xs text-gray-400">
              {product.stockKg} kg left
            </span>
          </div>
        </div>

      </div>
    </Link>
  );
}
