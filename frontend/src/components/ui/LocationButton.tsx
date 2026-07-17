import React from 'react';
import { Navigation, Loader2 } from 'lucide-react';

interface LocationButtonProps {
  onClick: () => void;
  isLoading: boolean;
  hasPermission: boolean;
  className?: string;
}

export const LocationButton: React.FC<LocationButtonProps> = ({ onClick, isLoading, hasPermission, className }) => {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`p-3 rounded-full shadow-lg bg-white text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${className || ''}`}
      aria-label="Locate me"
    >
      {isLoading ? (
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      ) : (
        <Navigation className={`w-6 h-6 ${hasPermission ? 'text-blue-500 fill-current' : ''}`} />
      )}
    </button>
  );
};
