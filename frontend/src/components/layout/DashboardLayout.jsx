import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const DashboardLayout = () => (
  <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
    <Sidebar />
    <main className="flex-1 p-6 lg:p-8 overflow-auto">
      <Outlet />
    </main>
  </div>
);

export default DashboardLayout;
