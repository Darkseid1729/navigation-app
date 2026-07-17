import React from 'react';
import { Search, X, Loader2 } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  isLoading: boolean;
  placeholder?: string;
  className?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onClear,
  isLoading,
  placeholder = "Search for a place...",
  className,
  onFocus,
  onBlur
}) => {
  return (
    <div className={`relative flex items-center w-full max-w-md bg-white rounded-xl shadow-lg ${className || ''}`}>
      <div className="pl-4 pr-3 py-3 text-gray-400">
        <Search className="w-5 h-5" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        className="flex-grow py-3 pr-4 bg-transparent outline-none text-gray-800 placeholder-gray-400 text-lg rounded-xl"
      />
      <div className="pr-4 py-3 flex items-center">
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
        ) : (
          value && (
            <button
              onClick={onClear}
              className="text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          )
        )}
      </div>
    </div>
  );
};
