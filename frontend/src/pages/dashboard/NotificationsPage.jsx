import { useEffect, useState } from 'react';
import { Bell, Trash2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationAPI } from '../../services';
import { useSocket } from '../../contexts/SocketContext';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const { setUnreadCount } = useSocket();

  const fetchNotifications = () => {
    setLoading(true);
    notificationAPI.getAll({ page })
      .then(({ data }) => {
        setNotifications(data.notifications);
        setPagination(data.pagination);
        setUnreadCount(data.unreadCount);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, [page]);

  const markRead = async (id) => {
    const { data } = await notificationAPI.markAsRead(id);
    setUnreadCount(data.unreadCount);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setUnreadCount(0);
    toast.success('All notifications marked as read');
    fetchNotifications();
  };

  const deleteNotif = async (id) => {
    const { data } = await notificationAPI.delete(id);
    setUnreadCount(data.unreadCount);
    fetchNotifications();
  };

  const typeIcons = {
    message: '💬',
    emergency: '🚨',
    system: '⚙️',
    vehicle: '🚗',
    security: '🔒',
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <button onClick={markAllRead} className="btn-secondary">
          <Check className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : notifications.length === 0 ? (
        <div className="card text-center py-16">
          <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n._id} className={`card flex items-start gap-4 ${!n.isRead ? 'border-l-4 border-l-primary-600' : ''}`}>
              <span className="text-2xl">{typeIcons[n.type] || '🔔'}</span>
              <div className="flex-1">
                <h3 className="font-medium">{n.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{n.message}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                {!n.isRead && (
                  <button onClick={() => markRead(n._id)} className="btn-secondary p-2" title="Mark read">
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => deleteNotif(n._id)} className="btn-danger p-2" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
};

export default NotificationsPage;
