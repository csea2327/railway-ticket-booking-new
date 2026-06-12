import React, { useState } from 'react';
import { User, Calendar, Shield, MapPin, ChevronLeft, ArrowRight, CheckCircle2, Copy } from 'lucide-react';
import { Train, Booking, User as UserType } from '../types';

interface BookingFormProps {
  train: Train;
  currentUser: UserType;
  onSuccess: (booking: Booking) => void;
  onCancel: () => void;
}

export default function BookingForm({ train, currentUser, onSuccess, onCancel }: BookingFormProps) {
  const [passengerName, setPassengerName] = useState(currentUser.name || '');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName || !age || !gender) {
      setError('Please fully complete all passenger form fields.');
      return;
    }

    if (parseInt(age) <= 0 || parseInt(age) > 125) {
      setError('Please input a valid age (1-125).');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser.user_id,
          train_id: train.train_id,
          passenger_name: passengerName,
          age: parseInt(age),
          gender,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to complete reservation booking');
      }

      onSuccess(data.booking);
    } catch (err: any) {
      setError(err.message || 'Reserve connection stalled');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-slate-900 rounded-none shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] max-w-2xl mx-auto overflow-hidden animate-fadeIn">
      {/* Mini Titlebar Header */}
      <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-2 border-slate-900 font-mono">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-950 border-2 border-slate-900 text-[10px] font-black uppercase tracking-wider rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer flex items-center gap-1"
          >
            <ChevronLeft className="h-3 w-3 stroke-[3]" /> Back
          </button>
          <div>
            <h3 className="text-sm font-black tracking-wider uppercase">Express Seat Allocation</h3>
            <p className="text-[9px] text-slate-400 mt-0.5">AC SLEEPER CLASS REGISTRY RESERVATION</p>
          </div>
        </div>
        <span className="text-[9px] bg-indigo-600 border border-slate-900 text-white font-mono px-2.5 py-0.5 rounded-none font-bold uppercase tracking-widest">
          STEP 2 of 2
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Selected Train Summary Board */}
        <div className="p-4 bg-indigo-50 border-2 border-slate-900 rounded-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex flex-col justify-between sm:flex-row items-start sm:items-center gap-4 font-mono">
          <div>
            <span className="text-[10px] bg-indigo-600 border border-slate-900 text-white font-mono px-2 py-0.5 rounded-none font-bold shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
              TRAIN {train.train_number}
            </span>
            <h4 className="text-sm font-black text-slate-900 mt-2 uppercase">{train.train_name}</h4>
            <div className="flex items-center gap-3 text-xs text-slate-600 mt-2 font-bold">
              <span className="flex items-center gap-1 text-slate-900 uppercase">
                <MapPin className="h-3.5 w-3.5 text-indigo-600 stroke-2" /> {train.source}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-900" />
              <span className="flex items-center gap-1 text-slate-900 uppercase">
                <MapPin className="h-3.5 w-3.5 text-indigo-600 stroke-2" /> {train.destination}
              </span>
            </div>
          </div>
          <div className="text-left sm:text-right border-t-2 border-dashed border-slate-300 sm:border-t-0 pt-2.5 sm:pt-0 w-full sm:w-auto">
            <div className="text-[10px] text-slate-450 uppercase font-black tracking-wider">Departure Locking:</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">{train.departure_time}</div>
            <div className="text-[10px] bg-emerald-105 bg-emerald-100 text-emerald-950 border border-slate-950 font-black font-mono px-2 py-0.5 rounded-none mt-1.5 inline-block uppercase animate-pulse">
              {train.available_seats} Seats Left
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-100 border-2 border-slate-900 rounded-none text-xs font-bold font-mono text-red-950 flex items-start gap-2.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] uppercase tracking-wider">
            <span>⚠️</span>
            <p className="leading-tight">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest border-b-2 border-slate-900 pb-2 flex items-center gap-2 font-mono">
            <User className="h-4 w-4 text-indigo-600 stroke-2" /> Passengers Log Specification
          </h4>

          <div className="space-y-4">
            {/* Passenger Name Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-950 uppercase tracking-widest font-mono block">Passenger Full Name (Match Photo ID)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter passenger name"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
                />
              </div>
            </div>

            {/* Age & Gender Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-950 uppercase tracking-widest font-mono block">Passenger Age</label>
                <div className="relative font-mono">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 28"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-950 uppercase tracking-widest font-mono block">Passenger Gender</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Male', 'Female', 'Other'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2 px-3 text-xs rounded-none font-black uppercase tracking-wider border-2 border-slate-900 text-center transition-all cursor-pointer ${
                        gender === g
                          ? 'bg-indigo-600 text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] translate-x-[-1px] translate-y-[-1px]'
                          : 'bg-white text-slate-900 hover:bg-slate-50 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 border-2 border-slate-900 rounded-none flex items-start gap-3 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-mono">
            <Shield className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5 stroke-2" />
            <p className="text-[10px] text-slate-500 leading-normal font-bold">
              CONSTRAINTS APPLIED: INSTANT SEAT RELEASE & REAL-TIME AUTO PNR SYNC. CANCEL POLICY ALLOWS ONE HOUR PRECEDING SOURCE STATION DISPATCH FOR FULL SECURE USER REFUNDS.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 bg-white hover:bg-slate-50 text-slate-900 font-black uppercase tracking-wider border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer text-xs font-mono"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer text-xs flex items-center justify-center gap-2 font-mono"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                'Secure & Book Seat'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
