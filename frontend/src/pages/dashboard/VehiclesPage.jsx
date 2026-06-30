import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, QrCode, Download, MapPin, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import { vehicleAPI } from '../../services';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import { VEHICLE_TYPES, FUEL_TYPES } from '../../components/ui/Badge';

const VehicleForm = ({ vehicle, onClose, onSave }) => {
  const [form, setForm] = useState(vehicle || {
    vehicleNumber: '', brand: '', model: '', color: '',
    fuelType: 'Petrol', registrationYear: new Date().getFullYear(), vehicleType: 'Car',
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append('image', image);

    try {
      if (vehicle?._id) {
        await vehicleAPI.update(vehicle._id, fd);
        toast.success('Vehicle updated');
      } else {
        await vehicleAPI.create(fd);
        toast.success('Vehicle added');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Vehicle Number</label>
          <input className="input" required value={form.vehicleNumber}
            onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })} />
        </div>
        <div><label className="label">Brand</label>
          <input className="input" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
        <div><label className="label">Model</label>
          <input className="input" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
        <div><label className="label">Color</label>
          <input className="input" required value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></div>
        <div><label className="label">Registration Year</label>
          <input type="number" className="input" required value={form.registrationYear}
            onChange={(e) => setForm({ ...form, registrationYear: parseInt(e.target.value) })} /></div>
        <div><label className="label">Vehicle Type</label>
          <select className="input" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>
            {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select></div>
        <div><label className="label">Fuel Type</label>
          <select className="input" value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })}>
            {FUEL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select></div>
        <div className="col-span-2">
          <label className="label">Vehicle Image</label>
          <input type="file" accept="image/*" className="input" onChange={(e) => setImage(e.target.files[0])} />
        </div>
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Saving...' : 'Save'}</button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
};

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [page, setPage] = useState(1);

  const fetchVehicles = () => {
    setLoading(true);
    vehicleAPI.getAll({ page, search })
      .then(({ data }) => {
        setVehicles(data.vehicles);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVehicles(); }, [page, search]);

  const handleDelete = async (id) => {
    if (!confirm('Remove this vehicle?')) return;
    try {
      await vehicleAPI.delete(id);
      toast.success('Vehicle removed');
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const downloadQR = async (id, smartTagId) => {
    try {
      const { data } = await vehicleAPI.downloadQR(id);
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${smartTagId}-qr.png`;
      a.click();
    } catch {
      toast.error('Download failed');
    }
  };

  const downloadCard = async (id, smartTagId) => {
    try {
      const { data } = await vehicleAPI.downloadCard(id);
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${smartTagId}-card.pdf`;
      a.click();
    } catch {
      toast.error('Download failed');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">My Vehicles</h1>
        <button onClick={() => setModal({ type: 'create' })} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Vehicle
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input className="input pl-10" placeholder="Search vehicles..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : vehicles.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-500 mb-4">No vehicles yet. Add your first vehicle!</p>
          <button onClick={() => setModal({ type: 'create' })} className="btn-primary">Add Vehicle</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {vehicles.map((v) => (
            <div key={v._id} className="card">
              {v.image?.url && (
                <img src={v.image.url} alt="" className="w-full h-40 object-cover rounded-lg mb-4" />
              )}
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-lg">{v.brand} {v.model}</h3>
                  <p className="text-sm text-gray-500">{v.vehicleNumber}</p>
                </div>
                <span className="badge bg-primary-100 text-primary-800">{v.vehicleType}</span>
              </div>
              <p className="text-sm text-primary-600 font-mono mb-3">{v.smartTagId}</p>
              {v.qrCode?.dataUrl && (
                <img src={v.qrCode.dataUrl} alt="QR" className="w-24 h-24 mx-auto mb-4" />
              )}
              <div className="flex flex-wrap gap-2">
                <button onClick={() => downloadQR(v._id, v.smartTagId)} className="btn-secondary text-xs py-1.5">
                  <Download className="w-3 h-3" /> QR
                </button>
                <button onClick={() => downloadCard(v._id, v.smartTagId)} className="btn-secondary text-xs py-1.5">
                  <Download className="w-3 h-3" /> PDF
                </button>
                <Link to={`/dashboard/vehicles/${v._id}`} className="btn-secondary text-xs py-1.5">
                  <MapPin className="w-3 h-3" /> Details
                </Link>
                <button onClick={() => setModal({ type: 'edit', vehicle: v })} className="btn-secondary text-xs py-1.5">
                  <Edit className="w-3 h-3" />
                </button>
                <button onClick={() => handleDelete(v._id)} className="btn-danger text-xs py-1.5">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal?.type === 'edit' ? 'Edit Vehicle' : 'Add Vehicle'}
      >
        {modal && (
          <VehicleForm
            vehicle={modal.vehicle}
            onClose={() => setModal(null)}
            onSave={() => { setModal(null); fetchVehicles(); }}
          />
        )}
      </Modal>
    </div>
  );
};

export default VehiclesPage;
