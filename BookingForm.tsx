import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Clock, ArrowUpDown, ChevronRight, AlertCircle } from 'lucide-react';
import { Train } from '../types';

interface TrainListProps {
  onSelectTrain: (train: Train) => void;
  trainsUpdatedToggle: boolean;
}

export default function TrainList({ onSelectTrain, trainsUpdatedToggle }: TrainListProps) {
  const [trains, setTrains] = useState<Train[]>([]);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTrains = async (src?: string, dest?: string) => {
    setLoading(true);
    setError('');
    try {
      let query = '';
      if (src || dest) {
        const params = new URLSearchParams();
        if (src) params.append('source', src);
        if (dest) params.append('destination', dest);
        query = `?${params.toString()}`;
      }

      const res = await fetch(`/api/trains${query}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch trains list');
      }
      setTrains(data.trains || []);
    } catch (err: any) {
      setError(err.message || 'Unable to load trains data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrains(source, destination);
  }, [trainsUpdatedToggle]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTrains(source, destination);
  };

  const handleClear = () => {
    setSource('');
    setDestination('');
    fetchTrains();
  };

  const handleSwap = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
    fetchTrains(destination, source);
  };

  // Extract unique sources and destinations for dropdown autocomplete hints if helpful,
  // or just let users write and filter dynamically. Providing a smart filter is amazing!
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Search Header widget */}
      <div className="bg-white border-2 border-slate-900 rounded-none shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] p-6">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2 font-mono">
          <Search className="h-4 w-4 text-indigo-600 stroke-2" /> SEARCH ACTIVE ROUTE REGISTER
        </h3>
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-extrabold text-slate-900 uppercase tracking-wider font-mono block">From (Source Hub)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <MapPin className="h-4 w-4 text-slate-550" />
              </span>
              <input
                type="text"
                placeholder="e.g. New Delhi"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
              />
            </div>
          </div>

          <div className="md:col-span-1 flex justify-center pb-1">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap Locations"
              className="p-2 bg-white hover:bg-slate-150 border-2 border-slate-900 text-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-extrabold text-slate-900 uppercase tracking-wider font-mono block">To (Destination Hub)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <MapPin className="h-4 w-4 text-slate-550" />
              </span>
              <input
                type="text"
                placeholder="e.g. Bhopal"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
              />
            </div>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                'Filter Register'
              )}
            </button>
            {(source || destination) && (
              <button
                type="button"
                onClick={handleClear}
                className="py-2.5 px-3 bg-white hover:bg-slate-50 border-2 border-slate-900 text-slate-900 font-extrabold text-xs uppercase tracking-wider rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Trains Display Grid/Cards */}
      <div id="trains-registry">
        {error && (
          <div className="p-4 bg-red-100 border-2 border-slate-900 rounded-none text-red-900 flex items-start gap-3 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] font-mono font-bold">
            <AlertCircle className="h-5 w-5 text-red-650 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-xs uppercase tracking-wider">Query Error</p>
              <p className="text-[11px] leading-relaxed mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3 font-mono">
            <span className="w-10 h-10 border-4 border-slate-250 border-t-indigo-600 rounded-none animate-spin"></span>
            <p className="text-xs font-black uppercase tracking-wider text-slate-800">Querying live terminal routes...</p>
          </div>
        ) : trains.length === 0 ? (
          <div className="p-12 text-center bg-white border-2 border-dashed border-slate-900 rounded-none">
            <MapPin className="h-10 w-10 text-slate-400 mx-auto stroke-1" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mt-3 font-mono">No matching routes available</h4>
            <p className="text-[11px] text-slate-500 mt-1.5 max-w-sm mx-auto font-mono">
              We couldn't locate any active train lines running between the selected source and destination terminuses. Reset or expand filters.
            </p>
            {(source || destination) && (
              <button
                onClick={handleClear}
                className="mt-4 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-2 border-slate-900 text-xs font-black uppercase tracking-wider rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer font-mono"
              >
                View All Active Trains
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1 font-mono">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                ACTIVE ROUTES ({trains.length})
              </span>
              <span className="text-[9px] bg-slate-900 text-slate-100 border border-slate-950 px-2 py-0.5 rounded-none font-bold tracking-widest uppercase">
                SECURE BOOKING LIVE
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {trains.map((train) => {
                const seatsAvailable = train.available_seats;
                const totalSeats = train.total_seats;

                let badgeColor = 'geo-badge-emerald rounded-none border-2 border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]';
                if (seatsAvailable === 0) {
                  badgeColor = 'geo-badge-rose rounded-none border-2 border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]';
                } else if (seatsAvailable <= 10) {
                  badgeColor = 'geo-badge-amber rounded-none border-2 border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]';
                }

                return (
                  <div
                    key={train.train_id}
                    className="bg-white border-2 border-slate-900 rounded-none shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all duration-200 group overflow-hidden"
                  >
                    <div className="flex flex-col md:flex-row md:items-stretch">
                      {/* Train Number & Identity Left Panel */}
                      <div className="bg-indigo-50 md:bg-indigo-50/50 border-b-2 md:border-b-0 md:border-r-2 border-slate-900 px-6 py-5 flex flex-row md:flex-col md:justify-center justify-between items-center md:items-start min-w-[160px] gap-2 font-mono">
                        <div>
                          <span className="text-[9px] font-black text-slate-450 uppercase tracking-widest block">
                            TRAIN NO
                          </span>
                          <span className="text-base font-extrabold text-slate-900 block mt-0.5">
                            #{train.train_number}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 bg-white border border-slate-900 text-slate-900 text-[10px] font-black uppercase tracking-wider rounded-none shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] md:mt-2">
                          Express Class
                        </span>
                      </div>

                      {/* Route Timings Middle Panel */}
                      <div className="flex-1 px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                        {/* Source station */}
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">DEPARTURE</p>
                          <p className="text-sm font-extrabold text-slate-900 leading-tight block">{train.source}</p>
                          <span className="text-[11px] font-mono bg-white border-2 border-slate-900 px-2 py-0.5 rounded-none inline-flex items-center gap-1 mt-1 text-slate-800 font-bold shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
                            <Clock className="h-3 w-3 text-indigo-600" /> {train.departure_time}
                          </span>
                        </div>

                        {/* Transition arrow visualization */}
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-full h-0.5 bg-slate-900 relative max-w-[120px]">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-0.5 bg-white border-2 border-slate-900 rounded-none shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
                              <ChevronRight className="h-3.5 w-3.5 text-slate-900 group-hover:text-indigo-650 transition-colors" />
                            </div>
                          </div>
                          <span className="text-[8px] text-slate-450 mt-2.5 uppercase tracking-widest font-mono font-bold">
                            SCHED LIVE
                          </span>
                        </div>

                        {/* Destination Station */}
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">ARRIVAL</p>
                          <p className="text-sm font-extrabold text-slate-900 leading-tight block">{train.destination}</p>
                          <span className="text-[11px] font-mono bg-white border-2 border-slate-900 px-2 py-0.5 rounded-none inline-flex items-center gap-1 mt-1 text-slate-800 font-bold shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
                            <Clock className="h-3 w-3 text-indigo-600" /> {train.arrival_time}
                          </span>
                        </div>
                      </div>

                      {/* Name & Booking Call-to-Action Right Panel */}
                      <div className="px-6 py-5 md:py-6 bg-slate-50 border-t-2 md:border-t-0 md:border-l-2 border-slate-900 flex md:flex-col justify-between md:justify-center items-center min-w-[200px] gap-4">
                        <div className="text-left md:text-center">
                          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">{train.train_name}</h4>
                          <span className={`inline-block border text-[10px] font-mono font-extrabold mt-1.5 py-0.5 px-2 ${badgeColor}`}>
                            {seatsAvailable === 0 ? 'SOLD OUT' : `${seatsAvailable} / ${totalSeats} SEATS`}
                          </span>
                        </div>

                        <button
                          onClick={() => seatsAvailable > 0 && onSelectTrain(train)}
                          disabled={seatsAvailable === 0}
                          className={`w-full py-2 px-3 border-2 border-slate-900 rounded-none text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none ${
                            seatsAvailable === 0
                              ? 'bg-slate-200 text-slate-400 border-slate-350 cursor-not-allowed shadow-none hover:translate-y-0'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px]'
                          }`}
                        >
                          {seatsAvailable === 0 ? 'Sold Out' : 'Reserve Train'} <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
