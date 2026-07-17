import React from 'react';
import { MapPin } from 'lucide-react';
import type { GeocodedPlace } from '../../types/search';

interface SearchResultsProps {
  results: GeocodedPlace[];
  isVisible: boolean;
  onSelect: (place: GeocodedPlace) => void;
  className?: string;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  isVisible,
  onSelect,
  className
}) => {
  if (!isVisible || results.length === 0) return null;

  return (
    <div className={`absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20 ${className || ''}`}>
      <ul className="max-h-80 overflow-y-auto">
        {results.map((place) => {
          // Split display name for better styling
          const parts = place.displayName.split(',');
          const mainText = parts[0];
          const subText = parts.slice(1).join(',').trim();

          return (
            <li key={place.id}>
              <button
                onClick={() => onSelect(place)}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors border-b border-gray-50 last:border-b-0 flex items-start space-x-3"
              >
                <div className="mt-1 flex-shrink-0 text-gray-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 font-medium truncate">{mainText}</p>
                  <p className="text-gray-500 text-sm truncate">{subText}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
