import { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Lock, User, ShieldCheck } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert("Unauthorized Access: Invalid Admin Credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 bg-grid-pattern">
      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 p-8 rounded-2xl shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 bg-blue-500/10 rounded-xl mb-4">
            <ShieldCheck className="text-blue-500" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white font-mono uppercase tracking-tighter">Admin Portal</h2>
          <p className="text-slate-500 text-[10px] mt-2 uppercase font-mono tracking-[0.3em]">Institutional Control Layer</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2 text-left">
            <label className="text-[10px] text-slate-500 uppercase font-bold ml-1">Admin Identity</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
              <input 
                type="email" 
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3.5 pl-11 pr-4 text-white focus:border-blue-500 outline-none transition-all text-sm"
                placeholder="admin@institution.edu"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2 text-left">
            <label className="text-[10px] text-slate-500 uppercase font-bold ml-1">Security Key</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
              <input 
                type="password" 
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3.5 pl-11 pr-4 text-white focus:border-blue-500 outline-none transition-all text-sm"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 mt-4 text-xs uppercase tracking-widest"
          >
            {loading ? "AUTHENTICATING..." : "INITIALIZE SYSTEM"}
          </button>
        </form>
      </div>
    </div>
  );
};