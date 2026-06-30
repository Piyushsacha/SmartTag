import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Car, MessageSquare, Bell, Settings, Shield,
  LogOut, Menu, X, Sun, Moon, QrCode, ScanLine,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useSocket } from '../../contexts/SocketContext';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { unreadCount } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/dashboard/vehicles', icon: Car, label: 'Vehicles' },
    { path: '/dashboard/messages', icon: MessageSquare, label: 'Messages' },
    { path: '/dashboard/notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
    { path: '/scan', icon: ScanLine, label: 'Scan QR' },
    { path: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  if (isAdmin) {
    navItems.push({ path: '/admin', icon: Shield, label: 'Admin Panel' });
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const NavContent = () => (
    <>
      <div className="p-6 border-b dark:border-gray-700">
        <Link to="/" className="flex items-center gap-2">
          <QrCode className="w-8 h-8 text-primary-600" />
          <div>
            <h1 className="font-bold text-lg">SmartTag</h1>
            <p className="text-xs text-gray-500">Vehicle Communication</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, icon: Icon, label, badge }) => (
          <Link
            key={path}
            to={path}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              location.pathname === path || location.pathname.startsWith(path + '/')
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="flex-1">{label}</span>
            {badge > 0 && (
              <span className="bg-danger-500 text-white text-xs rounded-full px-2 py-0.5">
                {badge}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t dark:border-gray-700 space-y-2">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
            {user?.avatar?.url ? (
              <img src={user.avatar.url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary-600 font-semibold">{user?.name?.[0]}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-danger-500 hover:bg-red-50 dark:hover:bg-red-900/20">
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-white dark:bg-gray-800 rounded-lg shadow"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700 flex flex-col transform transition-transform lg:transform-none ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <NavContent />
      </aside>
    </>
  );
};

export default Sidebar;
