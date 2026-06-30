import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

const ScanPage = () => {
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const [manualId, setManualId] = useState('');

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('qr-reader', {
      fps: 10,
      qrbox: { width: 250, height: 250 },
    });

    scanner.render(
      (decodedText) => {
        // Extract SmartTag ID from URL or direct ID
        const match = decodedText.match(/contact\/(ST-[A-F0-9]+-[A-Z0-9]+)/i)
          || decodedText.match(/(ST-[A-F0-9]+-[A-Z0-9]+)/i);
        if (match) {
          scanner.clear();
          toast.success('QR Code scanned!');
          navigate(`/contact/${match[1]}`);
        } else {
          toast.error('Invalid SmartTag QR code');
        }
      },
      () => {}
    );

    scannerRef.current = scanner;

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [navigate]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Scan QR Code</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Scan a SmartTag QR code to contact the vehicle owner</p>

      <div className="card max-w-md mx-auto mb-8">
        <div id="qr-reader" className="w-full" />
      </div>

      <div className="card max-w-md mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <QrCode className="w-5 h-5 text-primary-600" />
          <span className="font-medium">Or enter SmartTag ID manually</span>
        </div>
        <div className="flex gap-2">
          <input className="input" placeholder="ST-XXXX-XXXX" value={manualId}
            onChange={(e) => setManualId(e.target.value.toUpperCase())} />
          <button onClick={() => manualId && navigate(`/contact/${manualId}`)} className="btn-primary">
            Go
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScanPage;
