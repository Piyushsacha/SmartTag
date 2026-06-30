import { Loader2 } from 'lucide-react';

const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return <Loader2 className={`animate-spin text-primary-600 ${sizes[size]} ${className}`} />;
};

export const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Spinner size="lg" />
  </div>
);

export const LoadingOverlay = ({ message = 'Loading...' }) => (
  <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 flex flex-col items-center gap-3">
      <Spinner size="lg" />
      <p className="text-gray-600 dark:text-gray-300">{message}</p>
    </div>
  </div>
);

export default Spinner;
