import { useState, useEffect } from 'react';
import { Train as TrainIcon, Ticket, LogIn, LogOut, ShieldAlert, Award, Search, Menu, CheckCircle, Database } from 'lucide-react';
import { User, Train, Booking } from './types';
import AuthCard from './components/AuthCard';
import TrainList from './components/TrainList';
import BookingForm from './components/BookingForm';
import MyBookings from './components/MyBookings';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('railway_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<'trains' | 'bookings' | 'admin'>('trains');
  
  // Selected train for the booking wizard
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);
  
  // Freshly created booking to show as a gorgeous boarding pass printout right after reserving
  const [recentBooking, setRecentBooking] = useState<Booking | null>(null);

  // Toggle triggers to inform parent/subs of database sync adjustments
  const [trainsUpdatedToggle, setTrainsUpdatedToggle] = useState(false);
  const [bookingTriggerToggle, setBookingTriggerToggle] = useState(false);

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('railway_user', JSON.stringify(user));
    if (user.role === 'admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('trains');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('railway_user');
    setSelectedTrain(null);
    setRecentBooking(null);
    setActiveTab('trains');
  };

  const handleBookingSuccess = (booking: Booking) => {
    setRecentBooking(booking);
    setSelectedTrain(null);
    // Refresh seat counts and bookings panels
    setTrainsUpdatedToggle(!trainsUpdatedToggle);
    setBookingTriggerToggle(!bookingTriggerToggle);
  };

  const handleCancellationSuccess = () => {
    setTrainsUpdatedToggle(!trainsUpdatedToggle);
    setBookingTriggerToggle(!bookingTriggerToggle);
  };

  // Keep admin tab updated if trains get updated from admin side
  const handleTrainsModified = () => {
    setTrainsUpdatedToggle(!trainsUpdatedToggle);
    setBookingTriggerToggle(!bookingTriggerToggle);
  };

  return (
    <div className="min-h-screen bg-slate-50 geo-grid text-slate-900 font-sans flex flex-col justify-between">
      {/* Top Main Banner Navigation header */}
      <header className="bg-white border-b-2 border-slate-900 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-none border-2 border-slate-900 text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] animate-pulse">
              <TrainIcon className="h-6 w-6 stroke-2" />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none uppercase">
                National Express
              </h1>
              <p className="text-[10px] text-slate-500 font-mono mt-1 font-bold tracking-wider">
                RAILWAY REGISTRATION PORTAL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 font-mono">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 justify-end">
                    {currentUser.role === 'admin' ? (
                      <span className="bg-rose-100 text-rose-800 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-none border border-rose-800 inline-flex items-center gap-0.5">
                        <ShieldAlert className="h-3 w-3" /> System Admin
                      </span>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-none border border-emerald-800 inline-flex items-center gap-0.5">
                        <CheckCircle className="h-3 w-3" /> Standard Seat
                      </span>
                    )}
                    <span className="font-sans font-black">{currentUser.name}</span>
                  </div>
                  <div className="text-[10px] text-slate-450 tracking-tight">
                    {currentUser.email}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 bg-white hover:bg-slate-50 border-2 border-slate-900 text-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] transition-all text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-mono font-black text-amber-700 bg-amber-50 px-3 py-1.5 rounded-none border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                <LogIn className="h-3.5 w-3.5" /> IDENT_REQUIRED
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {!currentUser ? (
          <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-12 py-6 max-w-5xl mx-auto">
            <div className="max-w-xl space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-indigo-100 text-indigo-900 px-3 py-1.5 rounded-none border-2 border-slate-900 uppercase tracking-widest font-mono shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                <Award className="h-4 w-4 text-indigo-650" /> SECURE ALLOCATION REGISTRY
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight uppercase">
                Secure ACS Seat Booking Engine
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Welcome to the National Express online ticket allocation registry. Connect to search active rail routes, view real-time vacant seat buffers, securely confirm passenger details under prepared transactions, and process ticket cancellations instantly.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 text-left">
                <div className="p-5 bg-white rounded-none border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                  <h4 className="font-extrabold text-sm uppercase tracking-wider text-indigo-600 font-mono">■ Real SQL Engine</h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                    Designed with relational prepared statements utilizing parameter binds to prevent SQL injections.
                  </p>
                </div>
                <div className="p-5 bg-white rounded-none border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                  <h4 className="font-extrabold text-sm uppercase tracking-wider text-indigo-600 font-mono">■ Admin Control Room</h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed font-semibold">
                    Sign in with administrative credentials to unlock full CRUD panels and handle train models.
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full lg:max-w-md flex justify-center">
              <AuthCard onAuthSuccess={handleAuthSuccess} />
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            {/* Navigation Tabs bar or Section selector */}
            {!selectedTrain && !recentBooking && (
              <div className="flex flex-wrap gap-3 pb-2 border-b-2 border-slate-200">
                <button
                  onClick={() => setActiveTab('trains')}
                  className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all border-2 border-slate-900 cursor-pointer flex items-center gap-2 ${
                    activeTab === 'trains'
                      ? 'bg-indigo-600 text-white shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                      : 'bg-white text-slate-700 hover:bg-slate-50 hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all'
                  }`}
                >
                  <Search className="h-4 w-4" /> View & Search trains
                </button>

                <button
                  onClick={() => {
                    setActiveTab('bookings');
                    setBookingTriggerToggle(!bookingTriggerToggle); // refresh
                  }}
                  className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all border-2 border-slate-900 cursor-pointer flex items-center gap-2 ${
                    activeTab === 'bookings'
                      ? 'bg-indigo-600 text-white shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                      : 'bg-white text-slate-700 hover:bg-slate-50 hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all'
                  }`}
                >
                  <Ticket className="h-4 w-4" /> Booked Tickets Registry
                </button>

                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setActiveTab('admin')}
                    className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all border-2 border-slate-900 cursor-pointer flex items-center gap-2 ${
                      activeTab === 'admin'
                        ? 'bg-rose-650 text-white border-rose-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                        : 'bg-white text-rose-700 border-rose-950 hover:bg-rose-50 hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all'
                    }`}
                  >
                    <ShieldAlert className="h-4 w-4" /> Admin Control Room
                  </button>
                )}
              </div>
            )}

            {/* CONDITIONAL SUBSTAGES */}
            {recentBooking ? (
              /* BOARDING PASS TICKETS PRINT PREVIEW PANELS */
              <div className="max-w-md mx-auto bg-white border-2 border-slate-900 rounded-none shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] overflow-hidden animate-fadeIn">
                <div className="bg-emerald-600 text-white p-6 text-center border-b-2 border-slate-900">
                  <CheckCircle className="h-10 w-10 mx-auto stroke-2" />
                  <h3 className="text-sm font-black mt-2 uppercase tracking-wider font-mono">Reservation Secured</h3>
                  <p className="text-xs text-emerald-100 mt-1 font-mono">PNR BUFFER ALLOCATED OK</p>
                </div>

                {/* Classic boarding ticket look with dash divide */}
                <div className="p-6 space-y-5">
                  <div className="flex justify-between items-center text-xs border-b-2 border-dashed border-slate-900 pb-3 font-mono">
                    <div>
                      <span className="text-slate-400 uppercase block font-bold text-[10px]">PNR TICKET ID</span>
                      <span className="font-extrabold text-slate-900 text-sm">{recentBooking.ticket_id}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 uppercase block font-bold text-[10px]">STATUS LOCK</span>
                      <span className="font-bold text-emerald-600">CONFIRMED</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] bg-indigo-100 text-indigo-900 border-2 border-slate-900 px-2 py-0.5 font-mono font-bold">
                      TRAIN {recentBooking.train_number}
                    </span>
                    <h4 className="text-base font-black text-slate-900 leading-tight mt-1 uppercase">{recentBooking.train_name}</h4>
                  </div>

                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border-2 border-slate-900 rounded-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] font-mono text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">Departing</span>
                      <p className="font-black text-slate-900 mt-0.5">{recentBooking.source}</p>
                      <span className="text-[10px] text-indigo-650 font-bold block mt-0.5">{recentBooking.departure_time}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">Terminal Arrival</span>
                      <p className="font-black text-slate-900 mt-0.5">{recentBooking.destination}</p>
                      <span className="text-[10px] text-indigo-650 font-bold block mt-0.5">{recentBooking.arrival_time}</span>
                    </div>
                  </div>

                  <div className="space-y-1 py-1">
                    <span className="text-[9px] font-mono font-bold text-slate-400 tracking-wider block uppercase">
                      PASSENGER SPECIFICATIONS
                    </span>
                    <p className="text-xs font-bold text-slate-900">
                      {recentBooking.passenger_name} ({recentBooking.age} yrs, {recentBooking.gender})
                    </p>
                  </div>

                  <div className="border-t-2 border-slate-200 pt-4 text-center">
                    <div className="h-8 bg-slate-900 rounded-none mx-auto flex items-center justify-center">
                      <span className="text-[10px] font-mono tracking-[4px] text-slate-100 text-center font-bold">
                        ||||| ||| |||| || |||
                      </span>
                    </div>
                    <span className="text-[8px] font-mono text-slate-400 block mt-1 tracking-widest">
                      BARCODE_PNR_VERIFIED
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 px-6 py-4 flex gap-3 border-t-2 border-slate-900">
                  <button
                    onClick={() => {
                      setRecentBooking(null);
                      setActiveTab('bookings');
                      setBookingTriggerToggle(!bookingTriggerToggle);
                    }}
                    className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
                  >
                    View Registry
                  </button>
                  <button
                    onClick={() => {
                      setRecentBooking(null);
                      setActiveTab('trains');
                    }}
                    className="flex-1 py-2 px-3 bg-white hover:bg-slate-50 text-slate-900 text-xs font-black uppercase tracking-wider border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
                  >
                    Active Routes
                  </button>
                </div>
              </div>
            ) : selectedTrain ? (
              /* BOOKING STEP WIZARD STAGE */
              <div className="max-w-2xl mx-auto">
                <BookingForm
                  train={selectedTrain}
                  currentUser={currentUser}
                  onSuccess={handleBookingSuccess}
                  onCancel={() => setSelectedTrain(null)}
                />
              </div>
            ) : (
              /* STANDARD CONTROL TABS */
              <div>
                {activeTab === 'trains' && (
                  <TrainList
                    onSelectTrain={(train) => setSelectedTrain(train)}
                    trainsUpdatedToggle={trainsUpdatedToggle}
                  />
                )}

                {activeTab === 'bookings' && (
                  <MyBookings
                    currentUser={currentUser}
                    onCancellationSuccess={handleCancellationSuccess}
                    bookingTriggerToggle={bookingTriggerToggle}
                  />
                )}

                {activeTab === 'admin' && currentUser.role === 'admin' && (
                  <AdminPanel
                    onTrainsModified={handleTrainsModified}
                    trainsUpdatedToggle={trainsUpdatedToggle}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Structured Minimal Footnotes */}
      <footer className="bg-white border-t-2 border-slate-900 mt-16 py-8 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-bold text-slate-700">
          <div className="flex items-center gap-2 text-slate-900 uppercase">
            <Database className="h-4 w-4 text-indigo-600" />
            <span>SQLite Prepared Bindings • Relational MVC</span>
          </div>
          <div className="uppercase text-[11px] text-slate-500">
            Built with React, Express, and SQL • Schema Verified
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/database.sql"
              download="railway_database.sql"
              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all text-[11px] uppercase font-black underline flex items-center gap-1.5 cursor-pointer"
              title="Download MySQL Creation SQL scripts dump"
            >
              📥 Download MySQL scripts
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
