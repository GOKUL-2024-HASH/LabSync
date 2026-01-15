import { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, type User } from 'firebase/auth'; 
import { TelemetryBar } from './components/TelemetryBar';
import { LabCard } from './components/LabCard';
import { PriorityPanel } from './components/PriorityPanel';
import { AuditTrail } from './components/AuditTrail';
import { Login } from './components/Login';
import { ChatBot } from './components/ChatBot';
import { useLabs } from './hooks/useLabs';
import type { Lab } from './hooks/useLabs';
import { seedDatabase } from './utils/seedLabs'; // For bulk adding data

function App() {
  const [user, setUser] = useState<User | null>(null);
  const { labs, loading: labsLoading } = useLabs();
  const [selectedLab, setSelectedLab] = useState<Lab | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (authLoading || (user && labsLoading)) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center font-mono text-blue-500">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="tracking-widest animate-pulse uppercase text-[10px]">Syncing Assets...</span>
        </div>
      </div>
    );
  }

  if (!user) return <Login />;

  return (
    <div className="min-h-screen bg-[#020617] bg-grid-pattern text-slate-200 font-sans">
      <TelemetryBar />

      <main className="p-8 max-w-[1600px] mx-auto">
        <header className="mb-12 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-white mb-2 uppercase">
              Facility <span className="text-blue-500">Spatial Grid</span>
            </h1>
            <p className="text-slate-400 font-mono text-[10px] uppercase tracking-[0.2em]">
              Admin Identity: {user.email}
            </p>
          </div>
          
          <div className="flex gap-4">
            {/* SEED BUTTON - Click this once to add all 8 labs! */}
            <button 
              onClick={seedDatabase}
              className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border border-emerald-500/30 px-4 py-2 rounded-lg text-[10px] font-bold transition-all"
            >
              SEED BULK DATA
            </button>
            <button 
              onClick={() => auth.signOut()}
              className="text-[10px] font-bold text-slate-500 hover:text-red-400 transition-colors uppercase tracking-widest border border-slate-800 px-4 py-2 rounded-lg"
            >
              Terminate Session
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
          {labs.map((lab) => (
            <div key={lab.id} onClick={() => { setSelectedLab(lab); setIsPanelOpen(true); }} className="cursor-pointer">
              <LabCard {...lab} />
            </div>
          ))}
        </div>

        <section className="mt-20">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-slate-800"></div>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em]">Audit Persistence Layer</h2>
            <div className="h-px flex-1 bg-slate-800"></div>
          </div>
          <AuditTrail />
        </section>
      </main>

      <PriorityPanel selectedLab={selectedLab} isOpen={isPanelOpen} onClose={() => setIsPanelOpen(false)} />
      <ChatBot />
    </div>
  );
}

export default App;