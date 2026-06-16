import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';

// Farmer pages
import FarmerDashboard from './pages/farmer/Dashboard';
import FarmerProducts from './pages/farmer/Products';
import FarmerRegister from './pages/farmer/Register';

// Customer pages
import CustomerDashboard from './pages/customer/Dashboard';
import OrderDetail from './pages/customer/OrderDetail';

// Agent pages
import AgentDashboard from './pages/agent/Dashboard';
import AgentLogin from './pages/agent/Login';

function ProtectedRoute({ children, role }) {
  const { user, dbUser } = useAuth();
  if (!user) return <Navigate to='/login' />;
  if (role && dbUser?.role !== role) return <Navigate to='/' />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path='/' element={<Home />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/shop' element={<Shop />} />
        <Route path='/shop/:id' element={<ProductDetail />} />
        <Route path='/agent-login' element={<AgentLogin />} />

        {/* Customer */}
        <Route path='/checkout' element={
          <ProtectedRoute role='CUSTOMER'>
            <Checkout />
          </ProtectedRoute>
        } />
        <Route path='/dashboard' element={
          <ProtectedRoute role='CUSTOMER'>
            <CustomerDashboard />
          </ProtectedRoute>
        } />
        <Route path='/orders/:id' element={
          <ProtectedRoute role='CUSTOMER'>
            <OrderDetail />
          </ProtectedRoute>
        } />

        {/* Farmer */}
        <Route path='/farmer/register' element={
          <ProtectedRoute role='FARMER'>
            <FarmerRegister />
          </ProtectedRoute>
        } />
        <Route path='/farmer/dashboard' element={
          <ProtectedRoute role='FARMER'>
            <FarmerDashboard />
          </ProtectedRoute>
        } />
        <Route path='/farmer/products' element={
          <ProtectedRoute role='FARMER'>
            <FarmerProducts />
          </ProtectedRoute>
        } />

        {/* Agent */}
        <Route path='/agent/dashboard' element={
          <ProtectedRoute role='AGENT'>
            <AgentDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;