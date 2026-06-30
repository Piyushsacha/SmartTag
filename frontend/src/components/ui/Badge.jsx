const categoryColors = {
  'Parking Issue': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  'Lights On': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  'Window Open': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Accident: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  Emergency: 'bg-red-200 text-red-900 dark:bg-red-900/50 dark:text-red-200',
  Other: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

export const CategoryBadge = ({ category }) => (
  <span className={`badge ${categoryColors[category] || categoryColors.Other}`}>
    {category}
  </span>
);

export const MESSAGE_CATEGORIES = [
  'Parking Issue',
  'Lights On',
  'Window Open',
  'Accident',
  'Emergency',
  'Other',
];

export const VEHICLE_TYPES = ['Car', 'Motorcycle', 'Truck', 'Bus', 'Van', 'SUV', 'Other'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
