import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, AlertTriangle, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { vehicleAPI, dashboardAPI, messageAPI } from '../../services';
import Spinner from '../../components/ui/Spinner';

const VehicleDetailPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getVehicleDashboard(id)
      .then(({ data: res }) => setData(res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const updateParking = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        await vehicleAPI.updateParking(id, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        });
        toast.success('Parking location updated');
        const { data: res } = await dashboardAPI.getVehicleDashboard(id);
        setData(res);
      } catch {
        toast.error('Failed to update location');
      }
    });
  };

  const sendSOS = async () => {
    if (!confirm('Send SOS emergency alert?')) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        await messageAPI.sendSOS({
          vehicleId: id,
          location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        });
        toast.success('SOS alert sent!');
      } catch {
        toast.error('SOS failed');
      }
    });
  };

  const sendBreakdown = async () => {
    try {
      await messageAPI.sendBreakdown({ vehicleId: id, description: 'Vehicle breakdown assistance needed' });
      toast.success('Breakdown request logged');
    } catch {
      toast.error('Request failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!data) return <p>Vehicle not found</p>;

  const { vehicle, messageStats, recentMessages } = data;
  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">{vehicle.brand} {vehicle.model}</h1>
      <p className="text-gray-500 mb-8">{vehicle.vehicleNumber} • {vehicle.smartTagId}</p>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="font-semibold mb-4">Vehicle Info</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">Color</dt><dd>{vehicle.color}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Type</dt><dd>{vehicle.vehicleType}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Fuel</dt><dd>{vehicle.fuelType}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Year</dt><dd>{vehicle.registrationYear}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Messages</dt><dd>{vehicle.messageCount}</dd></div>
          </dl>
          {vehicle.qrCode?.dataUrl && (
            <img src={vehicle.qrCode.dataUrl} alt="QR" className="w-32 h-32 mx-auto mt-4" />
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><MapPin className="w-5 h-5" /> Parking Location</h2>
          {vehicle.parkingLocation?.lat ? (
            <>
              <p className="text-sm mb-4">{vehicle.parkingLocation.address || 'Location saved'}</p>
              {mapsKey && (
                <iframe
                  title="Parking Map"
                  className="w-full h-48 rounded-lg"
                  src={`https://www.google.com/maps/embed/v1/place?key=${mapsKey}&q=${vehicle.parkingLocation.lat},${vehicle.parkingLocation.lng}&zoom=15`}
                  allowFullScreen
                />
              )}
            </>
          ) : (
            <p className="text-gray-500 text-sm mb-4">No parking location saved</p>
          )}
          <button onClick={updateParking} className="btn-primary w-full">
            <MapPin className="w-4 h-4" /> Update Current Location
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-8">
        <button onClick={sendSOS} className="btn-danger flex-1">
          <AlertTriangle className="w-4 h-4" /> SOS Emergency
        </button>
        <button onClick={sendBreakdown} className="btn-secondary flex-1">
          <Wrench className="w-4 h-4" /> Breakdown Request
        </button>
      </div>

      {messageStats?.length > 0 && (
        <div className="card mb-6">
          <h2 className="font-semibold mb-4">Message Statistics</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {messageStats.map((s) => (
              <div key={s._id} className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="font-bold text-lg">{s.count}</p>
                <p className="text-xs text-gray-500">{s._id}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold mb-4">Recent Messages</h2>
        {recentMessages?.length ? recentMessages.map((m) => (
          <div key={m._id} className="py-3 border-b dark:border-gray-700 last:border-0">
            <p className="text-sm">{m.content}</p>
            <p className="text-xs text-gray-500">{m.category} • {new Date(m.createdAt).toLocaleString()}</p>
          </div>
        )) : <p className="text-gray-500">No messages yet</p>}
      </div>
    </div>
  );
};

export default VehicleDetailPage;
