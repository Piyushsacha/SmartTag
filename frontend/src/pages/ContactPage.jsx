import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Sparkles, Mic, MicOff, MapPin, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { vehicleAPI, messageAPI, aiAPI } from '../services';
import Spinner from '../components/ui/Spinner';
import { CategoryBadge, MESSAGE_CATEGORIES } from '../components/ui/Badge';

const ContactPage = () => {
  const { smartTagId } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ content: '', category: 'Parking Issue', smartTagId: smartTagId || '' });
  const [suggestions, setSuggestions] = useState([]);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [manualId, setManualId] = useState('');

  useEffect(() => {
    if (smartTagId) {
      vehicleAPI.getBySmartTag(smartTagId)
        .then(({ data }) => {
          setVehicle(data.vehicle);
          setForm((f) => ({ ...f, smartTagId }));
        })
        .catch(() => toast.error('SmartTag not found'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [smartTagId]);

  const loadSuggestions = async () => {
    try {
      const { data } = await aiAPI.getSuggestions({ category: form.category });
      setSuggestions(data.suggestions || []);
    } catch {
      toast.error('Could not load suggestions');
    }
  };

  const rewriteMessage = async () => {
    if (!form.content) return;
    try {
      const { data } = await aiAPI.rewrite(form.content);
      setForm({ ...form, content: data.rewritten });
      toast.success('Message rewritten politely');
    } catch {
      toast.error('Rewrite failed');
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      toast.error('Voice input not supported in this browser');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setForm((f) => ({ ...f, content: f.content ? `${f.content} ${transcript}` : transcript }));
    };
    recognition.onerror = () => {
      setListening(false);
      toast.error('Voice recognition failed');
    };
    recognition.start();
  };

  const shareLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        }));
        toast.success('Location attached');
      },
      () => toast.error('Could not get location')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const tagId = form.smartTagId || smartTagId;
      await messageAPI.sendAnonymous({ ...form, smartTagId: tagId });
      toast.success('Message sent anonymously!');
      setForm({ ...form, content: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const lookupTag = () => {
    if (manualId) navigate(`/contact/${manualId}`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Contact Vehicle Owner</h1>
          <p className="text-gray-600 dark:text-gray-400">Send an anonymous message — your identity stays private</p>
        </div>

        {!vehicle && !smartTagId && (
          <div className="card mb-6">
            <label className="label">Enter SmartTag ID</label>
            <div className="flex gap-2">
              <input className="input" placeholder="ST-XXXX-XXXX" value={manualId}
                onChange={(e) => setManualId(e.target.value.toUpperCase())} />
              <button onClick={lookupTag} className="btn-primary">Find</button>
            </div>
          </div>
        )}

        {vehicle && (
          <div className="card mb-6 text-center">
            {vehicle.image?.url && (
              <img src={vehicle.image.url} alt="" className="w-full h-32 object-cover rounded-lg mb-4" />
            )}
            <h2 className="text-xl font-semibold">{vehicle.brand} {vehicle.model}</h2>
            <p className="text-gray-500">{vehicle.color} • {vehicle.vehicleType}</p>
            <p className="text-sm font-mono text-primary-600 mt-2">{vehicle.smartTagId}</p>
          </div>
        )}

        {(vehicle || smartTagId) && (
          <form onSubmit={handleSubmit} className="card space-y-4">
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {MESSAGE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="label mb-0">Message</label>
                <div className="flex gap-2">
                  <button type="button" onClick={loadSuggestions} className="text-xs text-primary-600 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> AI Suggestions
                  </button>
                  <button type="button" onClick={rewriteMessage} className="text-xs text-primary-600">Rewrite Politely</button>
                  <button type="button" onClick={startVoiceInput} className={`text-xs flex items-center gap-1 ${listening ? 'text-red-500' : 'text-primary-600'}`}>
                    {listening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />} Voice
                  </button>
                </div>
              </div>
              <textarea className="input min-h-[120px]" required maxLength={1000} value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Write your message here..." />
              <p className="text-xs text-gray-500 text-right">{form.content.length}/1000</p>
            </div>

            {suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">AI Suggestions:</p>
                {suggestions.map((s, i) => (
                  <button key={i} type="button" onClick={() => setForm({ ...form, content: s })}
                    className="block w-full text-left p-3 text-sm bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100">
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={shareLocation} className="btn-secondary flex-1">
                <MapPin className="w-4 h-4" /> Share Location
              </button>
              {form.category === 'Emergency' && (
                <span className="flex items-center gap-1 text-red-500 text-sm">
                  <AlertTriangle className="w-4 h-4" /> Emergency
                </span>
              )}
            </div>

            <button type="submit" disabled={sending} className="btn-primary w-full">
              <Send className="w-4 h-4" /> {sending ? 'Sending...' : 'Send Anonymous Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ContactPage;
