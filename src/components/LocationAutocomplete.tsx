import { useState, useEffect, useRef } from "react";
import { MapPin, Search, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";

// Leaflet touches `window` at import time, so the map is client-only (ssr: false)
// to keep static prerender working. The input itself renders on the server normally.
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-800" />,
});

interface LocationResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string, lat?: number, lng?: number) => void;
  placeholder?: string;
  className?: string;
}

export default function LocationAutocomplete({
  value,
  onChange,
  placeholder = "Search birth place...",
  className = "",
}: LocationAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
  // Track lat/lng explicitly inside this component for the map
  const [coords, setCoords] = useState<[number, number] | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchLocation = async (text: string) => {
    if (!text || text.length < 3) {
      setResults([]);
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&limit=5&featuretype=city`);
      const data = await res.json();
      setResults(data);
      setIsOpen(true);
    } catch (err) {
      console.error("Location search failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val); // Notify parent of text change, wiping out strict lat/lng until selected again
    setCoords(null);
    
    if (debounceRef.current) clearTimeout(debounceRef.current);
    
    debounceRef.current = setTimeout(() => {
      searchLocation(val);
    }, 500);
  };

  const handleSelect = (result: LocationResult) => {
    // Simplify name (e.g. "Delhi, India" instead of full address if possible)
    const parts = result.display_name.split(",").map(p => p.trim());
    const shortName = parts.length > 2 ? `${parts[0]}, ${parts[parts.length - 1]}` : result.display_name;
    
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    
    setQuery(shortName);
    setCoords([lat, lon]);
    onChange(shortName, lat, lon);
    setIsOpen(false);
  };

  const handleMapPinMove = (pos: [number, number]) => {
    setCoords(pos);
    onChange(query, pos[0], pos[1]);
  };

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-5 w-5 text-cyan-500" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => { if (results.length > 0) setIsOpen(true) }}
          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-10 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
          placeholder={placeholder}
          required
        />
        {loading ? (
          <Loader2 className="absolute right-3 top-3 h-5 w-5 text-slate-400 animate-spin" />
        ) : (
          <Search className="absolute right-3 top-3 h-5 w-5 text-slate-400" />
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
          {results.map((result) => (
            <button
              key={result.place_id}
              type="button"
              onClick={() => handleSelect(result)}
              className="w-full text-left px-4 py-3 hover:bg-slate-700 border-b border-slate-700/50 last:border-0 transition-colors"
            >
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-cyan-500 shrink-0" />
                <span className="text-sm text-slate-200">{result.display_name}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Map visualizer for fine-tuning */}
      {coords && !isOpen && (
        <div className="mt-3 rounded-xl overflow-hidden border border-slate-700 shadow-inner bg-slate-800" style={{ height: '160px' }}>
          <div className="bg-slate-900 px-3 py-1.5 text-xs text-amber-300 font-semibold border-b border-slate-700 flex justify-between items-center">
            <span>Tap map to fine-tune exact birth coordinates</span>
            <span className="text-[10px] text-slate-400 font-mono">{coords[0].toFixed(4)}, {coords[1].toFixed(4)}</span>
          </div>
          <LeafletMap
            center={coords}
            onPinMove={handleMapPinMove}
            key={`${coords[0]}-${coords[1]}-init`} // force re-center on new search
          />
        </div>
      )}
    </div>
  );
}
