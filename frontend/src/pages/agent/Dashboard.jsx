import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function AgentDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('verifications');
  const { dbUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get('/agent/dashboard');
      setDashboard(res.data);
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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">🧑‍💼</div>
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    </div>
  );

  const { stats } = dashboard || {};

  return (
    <div className="min-h-screen bg-gray-50">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-bold text-green-800">AgriEssence</span>
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-semibold ml-2">
            Agent
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 text-sm">👋 {dbUser?.name}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-700 font-semibold"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pending', value: stats?.pendingVerifications, icon: '⏳' },
            { label: 'Approved', value: stats?.farmersApproved, icon: '✅' },
            { label: 'Groups', value: stats?.groupsCreated, icon: '👥' },
            { label: 'Group Farmers', value: stats?.groupFarmers, icon: '🌾' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl shadow p-5 text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <p className="text-2xl font-bold text-green-700">{s.value || 0}</p>
              <p className="text-gray-500 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {['verifications', 'cert-review', 'groups'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-semibold text-sm capitalize transition ${
                activeTab === tab
                  ? 'border-b-2 border-amber-600 text-amber-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'verifications' ? 'Field Visits' :
               tab === 'cert-review' ? 'Certificates' : 'Groups'}
            </button>
          ))}
        </div>

        {/* VERIFICATIONS TAB */}
        {activeTab === 'verifications' && <VerificationsTab />}

        {/* CERT REVIEW TAB */}
        {activeTab === 'cert-review' && <CertReviewTab />}

        {/* GROUPS TAB */}
        {activeTab === 'groups' && <GroupsTab />}

      </div>
    </div>
  );
}

// ── VERIFICATIONS TAB ─────────────────────────
function VerificationsTab() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await API.get('/agent/verifications');
      setRequests(res.data.requests);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const handleDecide = async (id, decision) => {
    try {
      await API.patch(`/agent/verifications/${id}/decide`, { decision });
      fetchRequests();
    } catch {
      // handle
    }
  };

  if (loading) return <p className="text-gray-400 text-center py-8">Loading...</p>;

  return (
    <div className="space-y-4">
      {requests.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">✅</div>
          <p>No pending verification requests</p>
        </div>
      ) : requests.map(req => (
        <div key={req.id} className="bg-white rounded-xl shadow p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-bold text-gray-800">
                {req.farmer?.user?.name}
              </p>
              <p className="text-sm text-gray-500">
                📍 {req.farmer?.village}, {req.farmer?.district}, {req.farmer?.state}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                📞 {req.farmer?.user?.phone}
              </p>
              <p className="text-xs text-gray-400">
                Requested: {new Date(req.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-semibold">
              {req.status}
            </span>
          </div>

          {req.status === 'pending' && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => handleDecide(req.id, 'approved')}
                className="flex-1 bg-green-700 text-white py-2 rounded-lg font-semibold hover:bg-green-800 transition text-sm"
              >
                ✅ Approve
              </button>
              <button
                onClick={() => handleDecide(req.id, 'rejected')}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 transition text-sm"
              >
                ❌ Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── CERT REVIEW TAB ───────────────────────────
function CertReviewTab() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFarmers();
  }, []);

  const fetchFarmers = async () => {
    try {
      const res = await API.get('/agent/cert-review');
      setFarmers(res.data.farmers);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const handleDecide = async (farmerId, decision) => {
    try {
      await API.patch(`/agent/cert-review/${farmerId}`, { decision });
      fetchFarmers();
    } catch {
      // handle
    }
  };

  if (loading) return <p className="text-gray-400 text-center py-8">Loading...</p>;

  return (
    <div className="space-y-4">
      {farmers.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">📜</div>
          <p>No certificates to review</p>
        </div>
      ) : farmers.map(farmer => (
        <div key={farmer.id} className="bg-white rounded-xl shadow p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-bold text-gray-800">{farmer.user?.name}</p>
              <p className="text-sm text-gray-500">
                📍 {farmer.village}, {farmer.district}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Certificate: {farmer.certType} — {farmer.certNumber}
              </p>
              {farmer.certFile && (
                
                <a href={`http://localhost:5000/uploads/${farmer.certFile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline mt-1 block"
                >
                  📎 View Certificate
                </a>
              )}
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => handleDecide(farmer.id, 'APPROVED')}
              className="flex-1 bg-green-700 text-white py-2 rounded-lg font-semibold hover:bg-green-800 transition text-sm"
            >
              ✅ Approve
            </button>
            <button
              onClick={() => handleDecide(farmer.id, 'REJECTED')}
              className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 transition text-sm"
            >
              ❌ Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── GROUPS TAB ────────────────────────────────
function GroupsTab() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', district: '', state: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const res = await API.get('/agent/groups');
      setGroups(res.data.groups);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await API.post('/agent/groups', form);
      setForm({ name: '', district: '', state: '' });
      setShowForm(false);
      fetchGroups();
    } catch {
      // handle
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <p className="text-gray-400 text-center py-8">Loading...</p>;

  return (
    <div>
      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-6 bg-amber-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-700 transition"
      >
        {showForm ? '✕ Cancel' : '+ Create Group'}
      </button>

      {/* Create Group Form */}
      {showForm && (
        <form onSubmit={handleCreateGroup} className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6 space-y-4">
          <h3 className="font-bold text-amber-800">Create Farmer Group</h3>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Group Name</label>
            <input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Warangal Organic Farmers"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none bg-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">District</label>
              <input
                value={form.district}
                onChange={e => setForm({ ...form, district: e.target.value })}
                placeholder="District"
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">State</label>
              <input
                value={form.state}
                onChange={e => setForm({ ...form, state: e.target.value })}
                placeholder="State"
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none bg-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full bg-amber-600 text-white py-3 rounded-xl font-bold hover:bg-amber-700 transition disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Group →'}
          </button>
        </form>
      )}

      {/* Groups List */}
      {groups.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">👥</div>
          <p>No groups created yet</p>
        </div>
      ) : groups.map(group => (
        <div key={group.id} className="bg-white rounded-xl shadow p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-bold text-gray-800">{group.name}</p>
              <p className="text-sm text-gray-500">
                📍 {group.district}, {group.state}
              </p>
            </div>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
              {group.farmers?.length || 0} farmers
            </span>
          </div>

          {/* Farmers in group */}
          {group.farmers?.length > 0 && (
            <div className="border-t pt-3 space-y-2">
              {group.farmers.map(f => (
                <div key={f.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">🌾 {f.user?.name}</span>
                  <span className="text-gray-400">{f.user?.phone}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}