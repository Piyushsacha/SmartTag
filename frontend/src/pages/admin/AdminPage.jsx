import { useEffect, useState } from 'react';
import { Users, Car, MessageSquare, Download, Ban, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { dashboardAPI } from '../../services';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';

const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dashboardAPI.adminStats()
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'users') {
      dashboardAPI.adminUsers({ page })
        .then(({ data }) => { setUsers(data.users); setPagination(data.pagination); });
    } else if (tab === 'messages') {
      dashboardAPI.adminMessages({ page, isSpam: 'true' })
        .then(({ data }) => { setMessages(data.messages); setPagination(data.pagination); });
    }
  }, [tab, page]);

  const blockUser = async (id) => {
    await dashboardAPI.blockUser(id);
    toast.success('User status updated');
    dashboardAPI.adminUsers({ page }).then(({ data }) => setUsers(data.users));
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return;
    await dashboardAPI.deleteUser(id);
    toast.success('User deleted');
    dashboardAPI.adminUsers({ page }).then(({ data }) => setUsers(data.users));
  };

  const deleteSpam = async (id) => {
    await dashboardAPI.deleteSpam(id);
    toast.success('Spam deleted');
    dashboardAPI.adminMessages({ page, isSpam: 'true' }).then(({ data }) => setMessages(data.messages));
  };

  const exportCSV = async (type) => {
    const fn = type === 'users' ? dashboardAPI.exportUsers : dashboardAPI.exportMessages;
    const { data } = await fn();
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-export.csv`;
    a.click();
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users' },
    { id: 'messages', label: 'Spam Messages' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

      <div className="flex gap-2 mb-8 border-b dark:border-gray-700">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); setPage(1); }}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              tab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {[
              { label: 'Users', value: stats.stats.userCount, icon: Users },
              { label: 'Vehicles', value: stats.stats.vehicleCount, icon: Car },
              { label: 'Messages', value: stats.stats.messageCount, icon: MessageSquare },
              { label: 'Spam', value: stats.stats.spamCount, icon: MessageSquare },
              { label: 'Blocked', value: stats.stats.blockedUsers, icon: Ban },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="card">
                <Icon className="w-6 h-6 text-primary-600 mb-2" />
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            ))}
          </div>

          {stats.monthlyGrowth?.length > 0 && (
            <div className="card mb-8">
              <h2 className="font-semibold mb-4">User Growth</h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats.monthlyGrowth.map((m) => ({ month: m._id, users: m.count }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="users" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="flex gap-4">
            <button onClick={() => exportCSV('users')} className="btn-secondary">
              <Download className="w-4 h-4" /> Export Users CSV
            </button>
            <button onClick={() => exportCSV('messages')} className="btn-secondary">
              <Download className="w-4 h-4" /> Export Messages CSV
            </button>
          </div>
        </>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="card flex items-center justify-between">
              <div>
                <p className="font-medium">{u.name}</p>
                <p className="text-sm text-gray-500">{u.email}</p>
                {u.isBlocked && <span className="badge bg-red-100 text-red-800">Blocked</span>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => blockUser(u._id)} className="btn-secondary text-sm">
                  <Ban className="w-4 h-4" /> {u.isBlocked ? 'Unblock' : 'Block'}
                </button>
                <button onClick={() => deleteUser(u._id)} className="btn-danger text-sm">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m._id} className="card">
              <p className="text-sm">{m.content}</p>
              <p className="text-xs text-gray-500 mt-1">
                {m.recipient?.email} • {new Date(m.createdAt).toLocaleString()}
              </p>
              <button onClick={() => deleteSpam(m._id)} className="btn-danger text-sm mt-2">
                <Trash2 className="w-4 h-4" /> Delete Spam
              </button>
            </div>
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};

export default AdminPage;
