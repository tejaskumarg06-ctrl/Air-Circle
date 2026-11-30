import { useEffect, useId, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import type { LocationResult } from '../../shared/types';
import { searchLocationsApi } from '../services/api';

interface LocationSearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (location: LocationResult) => void;
}

const PRESET_INDIAN_CITIES: LocationResult[] = [
  {
    id: '1273294',
    name: 'New Delhi',
    admin1: 'Delhi',
    country: 'India',
    countryCode: 'IN',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  },
  {
    id: '1275339',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    countryCode: 'IN',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
  },
  {
    id: '1277333',
    name: 'Bengaluru',
    admin1: 'Karnataka',
    country: 'India',
    countryCode: 'IN',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
  },
  {
    id: '1275004',
    name: 'Kolkata',
    admin1: 'West Bengal',
    country: 'India',
    countryCode: 'IN',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
  },
  {
    id: '1264527',
    name: 'Chennai',
    admin1: 'Tamil Nadu',
    country: 'India',
    countryCode: 'IN',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
  },
];

export function LocationSearchDialog({ open, onClose, onSelect }: LocationSearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setError('Enter at least 2 characters to search.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const found = await searchLocationsApi(trimmed);
      setResults(found);
      if (found.length === 0) {
        setError(`No locations found for "${trimmed}". Try another city name.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-lg rounded-2xl border border-teal-900/10 bg-white p-0 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <h1 id={titleId} className="text-lg font-semibold text-[#0F292E]">
          Select City or Location
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close location search"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5 p-6">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1">
            <label htmlFor={inputId} className="sr-only">
              Search city name
            </label>
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city (e.g., Delhi, Pune, Jaipur, London)..."
              autoFocus
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-[#0F292E] placeholder:text-slate-400 focus:border-[#0F6B73]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D4F56] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F6B73] disabled:opacity-60"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && (
          <p role="alert" className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
            {error}
          </p>
        )}

        {results.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Geocoding Results (Open-Meteo)
            </p>
            <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
              {results.map((loc) => (
                <li key={loc.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(loc);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[#E6F4F4]/60"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F292E]">{loc.name}</p>
                      <p className="text-xs text-slate-500">
                        {[loc.admin1, loc.country].filter(Boolean).join(', ')} • {loc.timezone}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick Select (Major Indian Cities)
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_INDIAN_CITIES.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => {
                  onSelect(city);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#0F292E] hover:border-[#0F6B73] hover:bg-[#E6F4F4]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#0F6B73]" aria-hidden="true" />
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
