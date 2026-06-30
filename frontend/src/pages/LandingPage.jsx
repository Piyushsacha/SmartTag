import { Link } from 'react-router-dom';
import { QrCode, Shield, MessageSquare, Zap, ArrowRight } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const LandingPage = () => {
  const { darkMode } = useTheme();

  const features = [
    { icon: QrCode, title: 'QR Code Contact', desc: 'Scan a QR code to reach vehicle owners anonymously' },
    { icon: Shield, title: 'Privacy First', desc: 'Personal contact info never shared with strangers' },
    { icon: MessageSquare, title: 'Smart Messages', desc: 'AI-powered polite message suggestions and translation' },
    { icon: Zap, title: 'Real-Time Alerts', desc: 'Instant notifications for parking issues and emergencies' },
  ];

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <QrCode className="w-8 h-8 text-primary-600" />
          <span className="font-bold text-xl">SmartTag</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="btn-secondary">Login</Link>
          <Link to="/register" className="btn-primary">Get Started</Link>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
          AI-Powered Vehicle Communication
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10">
          Contact any vehicle owner anonymously via QR code or SmartTag ID.
          No personal information shared. Powered by Google Gemini AI.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register" className="btn-primary text-lg px-8 py-3">
            Create Free Account <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/contact" className="btn-outline text-lg px-8 py-3">
            Send Anonymous Message
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card text-center hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Icon className="w-7 h-7 text-primary-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">{title}</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">{desc}</p>
          </div>
        ))}
      </section>

      <footer className="border-t dark:border-gray-800 py-8 text-center text-gray-500 text-sm">
        <p>&copy; 2026 SmartTag. AI-Powered Vehicle Communication System.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
