import React, { useState } from 'react';
import { Mail, Lock, User, UserPlus, Shield } from 'lucide-react';
import { User as UserType } from '../types';

interface AuthCardProps {
  onAuthSuccess: (user: UserType) => void;
}

export default function AuthCard({ onAuthSuccess }: AuthCardProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = isLogin ? { email, password } : { name, email, password };
    const endpoint = isLogin ? '/api/login' : '/api/register';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setSuccess(data.message || 'Success!');
      
      // Deliberate small timeout to let the user see their success message
      setTimeout(() => {
        onAuthSuccess(data.user);
      }, 800);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleShortcut = (role: 'user' | 'admin') => {
    if (role === 'admin') {
      setEmail('admin@railway.com');
      setPassword('admin123');
      setIsLogin(true);
    } else {
      setEmail('john@gmail.com');
      setPassword('john123');
      setIsLogin(true);
    }
  };

  return (
    <div id="auth-panel" className="max-w-md w-full bg-white rounded-none border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] overflow-hidden transition-all duration-300">
      <div className="bg-indigo-600 px-6 py-8 text-white relative border-b-2 border-slate-900">
        <div className="absolute top-4 right-4 bg-slate-900 text-slate-100 px-2 py-0.5 border border-white text-[9px] font-mono tracking-widest font-black">
          SECURE PROTOCOL
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-none border border-white">
            <Shield className="h-6 w-6 stroke-2 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight uppercase">Railway Portal</h2>
            <p className="text-xs text-indigo-200 mt-0.5 font-mono">National Rail Terminus Client</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-5 p-4 bg-red-100 border-2 border-slate-900 rounded-none text-xs text-red-900 flex items-center gap-2.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-bold uppercase tracking-wider font-mono">
            <span>⚠️</span>
            <p className="leading-tight">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-5 p-4 bg-emerald-100 border-2 border-slate-900 rounded-none text-xs text-emerald-900 flex items-center gap-2.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-bold uppercase tracking-wider font-mono">
            <span>✅</span>
            <p className="leading-tight">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-950 uppercase tracking-widest font-mono block">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-950 uppercase tracking-widest font-mono block">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-950 uppercase tracking-widest font-mono block">Password (Static Lock)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 geo-input rounded-none font-semibold text-xs placeholder-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 geo-btn-primary rounded-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] hover:shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : isLogin ? (
              'Access Terminus Client'
            ) : (
              'Write Key Account'
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 font-mono font-bold uppercase">
          <div>
            {isLogin ? "New to the platform?" : "Already registered?"}{' '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccess('');
              }}
              className="font-black text-indigo-650 hover:text-indigo-800 focus:outline-none underline text-xs cursor-pointer"
            >
              {isLogin ? 'Create Terminal Card' : 'Process Identity Slip'}
            </button>
          </div>
        </div>

        {/* Demo Shortcut Panel */}
        <div className="mt-6 p-4 bg-slate-50 border-2 border-slate-900 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-mono">
          <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-1">
            <UserPlus className="h-3 w-3" /> DEBUG SHORTCUTS
          </h3>
          <div className="grid grid-cols-2 gap-3.5">
            <button
              onClick={() => handleShortcut('user')}
              className="text-left p-2.5 bg-white border-2 border-slate-900 text-slate-800 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer group"
            >
              <div className="font-extrabold text-xs uppercase text-slate-900 tracking-tight">Standard</div>
              <div className="text-[9px] text-slate-450 mt-0.5">john@gmail.com</div>
            </button>
            <button
              onClick={() => handleShortcut('admin')}
              className="text-left p-2.5 bg-white border-2 border-slate-900 text-slate-800 rounded-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer group"
            >
              <div className="font-extrabold text-xs uppercase text-slate-900 tracking-tight">System Admin</div>
              <div className="text-[9px] text-slate-450 mt-0.5">admin@railway.com</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
