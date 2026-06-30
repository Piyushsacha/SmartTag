import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, MessageSquare, AlertTriangle, Bell } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { dashboardAPI } from '../../services';
import Spinner from '../../components/ui/Spinner';
import { CategoryBadge } from '../../components/ui/Badge';

const COLORS = ['#2563eb', '#f59e0b', '#ef4444', '#22c55e', '#8b5cf6', '#6b7280'];

const StatCard = ({ icon: Icon, label, value, color, link }) => (
  <Link to={link} className="card hover:shadow-md transition-shadow">
    <div className="flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  </Link>
);

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getStats()
      .then(({ data: res }) => setData(res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!data) return <p>Failed to load dashboard</p>;

  const { stats, recentMessages, categoryStats, monthlyMessages, recentActivity } = data;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={Car} label="Vehicles" value={stats.vehicles} color="bg-primary-600" link="/dashboard/vehicles" />
        <StatCard icon={MessageSquare} label="Messages" value={stats.messages} color="bg-green-600" link="/dashboard/messages" />
        <StatCard icon={Bell} label="Unread" value={stats.unreadMessages} color="bg-yellow-600" link="/dashboard/messages" />
        <StatCard icon={AlertTriangle} label="Emergencies" value={stats.emergencies} color="bg-red-600" link="/dashboard/messages?isEmergency=true" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="font-semibold mb-4">Messages by Category</h2>
          {categoryStats?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={categoryStats.map((c) => ({ name: c._id, value: c.count }))}
                  cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                  {categoryStats.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-10">No messages yet</p>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Monthly Messages</h2>
          {monthlyMessages?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyMessages.map((m) => ({ month: m._id, count: m.count }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-10">No data yet</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold">Recent Messages</h2>
            <Link to="/dashboard/messages" className="text-sm text-primary-600">View all</Link>
          </div>
          <div className="space-y-3">
            {recentMessages?.length ? recentMessages.map((msg) => (
              <div key={msg._id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <CategoryBadge category={msg.category} />
                    {msg.isEmergency && <span className="badge bg-red-100 text-red-800">Emergency</span>}
                  </div>
                  <p className="text-sm truncate">{msg.aiSummary || msg.content}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {msg.vehicle?.brand} {msg.vehicle?.model} • {new Date(msg.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )) : <p className="text-gray-500 text-center py-6">No messages yet</p>}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-2">
            {recentActivity?.length ? recentActivity.map((log) => (
              <div key={log._id} className="flex justify-between text-sm py-2 border-b dark:border-gray-700 last:border-0">
                <span>{log.action}</span>
                <span className="text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            )) : <p className="text-gray-500 text-center py-6">No activity yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
