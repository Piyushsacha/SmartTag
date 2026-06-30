import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Star, Trash2, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { messageAPI, aiAPI } from '../../services';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import { CategoryBadge, MESSAGE_CATEGORIES } from '../../components/ui/Badge';

const MessagesPage = () => {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    isEmergency: searchParams.get('isEmergency') || '',
    page: 1,
  });
  const [selected, setSelected] = useState(null);
  const [replySuggestions, setReplySuggestions] = useState([]);

  const fetchMessages = () => {
    setLoading(true);
    const params = { page: filters.page };
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.isEmergency) params.isEmergency = filters.isEmergency;

    messageAPI.getAll(params)
      .then(({ data }) => {
        setMessages(data.messages);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMessages(); }, [filters]);

  const openMessage = async (msg) => {
    try {
      const { data } = await messageAPI.getOne(msg._id);
      setSelected(data.message);
      const suggestions = await aiAPI.replySuggestions({
        message: data.message.content,
        category: data.message.category,
      });
      setReplySuggestions(suggestions.data.suggestions || []);
    } catch {
      setSelected(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    await messageAPI.delete(id);
    toast.success('Message deleted');
    setSelected(null);
    fetchMessages();
  };

  const handleMarkAllRead = async () => {
    await messageAPI.markAllRead();
    toast.success('All marked as read');
    fetchMessages();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">Messages</h1>
        <button onClick={handleMarkAllRead} className="btn-secondary">
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input className="input pl-10" placeholder="Search messages..."
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })} />
        </div>
        <select className="input w-auto" value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}>
          <option value="">All Categories</option>
          {MESSAGE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input w-auto" value={filters.isEmergency}
          onChange={(e) => setFilters({ ...filters, isEmergency: e.target.value, page: 1 })}>
          <option value="">All Types</option>
          <option value="true">Emergency Only</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div key={msg._id}
              onClick={() => openMessage(msg)}
              className={`card cursor-pointer hover:shadow-md transition-shadow ${!msg.isRead ? 'border-l-4 border-l-primary-600' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CategoryBadge category={msg.category} />
                    {msg.isEmergency && <span className="badge bg-red-100 text-red-800">Emergency</span>}
                    {msg.isFavorite && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                  </div>
                  <p className="text-sm">{msg.aiSummary || msg.content}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {msg.vehicle?.brand} {msg.vehicle?.model} • {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {messages.length === 0 && <p className="text-center text-gray-500 py-10">No messages found</p>}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={(p) => setFilters({ ...filters, page: p })} />

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Message Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <CategoryBadge category={selected.category} />
              {selected.isEmergency && <span className="badge bg-red-100 text-red-800">Emergency</span>}
            </div>
            <p className="text-lg">{selected.content}</p>
            {selected.aiSummary && (
              <p className="text-sm text-gray-500"><strong>AI Summary:</strong> {selected.aiSummary}</p>
            )}
            {selected.location?.address && (
              <p className="text-sm"><strong>Location:</strong> {selected.location.address}</p>
            )}
            {replySuggestions.length > 0 && (
              <div>
                <p className="label">AI Reply Suggestions</p>
                <div className="space-y-2">
                  {replySuggestions.map((s, i) => (
                    <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm">{s}</div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={() => handleDelete(selected._id)} className="btn-danger">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MessagesPage;
