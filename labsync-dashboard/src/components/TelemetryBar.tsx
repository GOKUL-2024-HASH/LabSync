import { Radio } from 'lucide-react';

export const TelemetryBar = () => {
  return (
    <div className="h-12 border-b border-slate-800 bg-background/50 backdrop-blur-md flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Live Sync Active</span>
        </div>
      </div>
      
      <div className="flex gap-8 text-[11px] font-mono">
        <div className="text-slate-400">TOTAL LABS: <span className="text-white">12</span></div>
        <div className="text-slate-400">ACTIVE SESSIONS: <span className="text-placement">04</span></div>
      </div>
    </div>
  );
};