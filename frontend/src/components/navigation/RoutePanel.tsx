import React from 'react';
import type { RouteInfo } from '../../types/routing';
import { formatDistance, formatDuration } from '../../utils/formatters';
import { Navigation, X } from 'lucide-react';

interface RoutePanelProps {
  route: RouteInfo;
  onStart: () => void;
  onCancel: () => void;
}

export const RoutePanel: React.FC<RoutePanelProps> = ({ route, onStart, onCancel }) => {
  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-sm bg-white rounded-2xl shadow-2xl p-5 z-10 border border-gray-100">
      <button 
        onClick={onCancel}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="mb-4">
        <h3 className="text-2xl font-bold text-gray-900">
          {formatDuration(route.duration)}
        </h3>
        <p className="text-gray-500 font-medium mt-1">
          {formatDistance(route.distance)}
        </p>
      </div>

      <button
        onClick={onStart}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg shadow-blue-200 flex items-center justify-center space-x-2 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-100"
      >
        <Navigation className="w-5 h-5 fill-current" />
        <span>Start Navigation</span>
      </button>
    </div>
  );
};
