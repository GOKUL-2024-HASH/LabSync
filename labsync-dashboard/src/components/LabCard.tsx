import { motion } from 'framer-motion';
import { ShieldAlert, Zap, Clock, User, CheckCircle2 } from 'lucide-react';

export const LabCard = ({ name, status, priority, occupiedBy, timeLeft }: any) => {
  // Priority-based border and shadow effects
  const priorityStyles: any = {
    P1: "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] bg-red-500/5",
    P2: "border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)] bg-blue-500/5",
    P3: "border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)] bg-emerald-500/5",
    none: "border-slate-800 bg-slate-900/40 hover:border-slate-700"
  };

  // Text colors for different laboratory states
  const statusColors: any = {
    available: "text-emerald-400",
    occupied: "text-amber-400",
    maintenance: "text-red-400"
  };

  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.02 }}
      className={`p-6 rounded-2xl border transition-all backdrop-blur-md ${priorityStyles[priority || 'none']}`}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
          {priority === 'P1' ? <ShieldAlert className="text-red-500" size={20} /> : <Zap className="text-blue-500" size={20} />}
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md bg-slate-950 border border-slate-800 ${statusColors[status]}`}>
          {status}
        </span>
      </div>

      <h3 className="text-lg font-bold text-white mb-4 font-mono truncate">{name}</h3>

      <div className="space-y-3">
        {/* Dynamic Occupant Display */}
        <div className="flex items-center gap-3 text-slate-400">
          <User size={14} />
          <span className="text-xs truncate">
            {status === 'available' ? 'Vacant' : status === 'maintenance' ? 'Under Repair' : (occupiedBy || 'Occupied')}
          </span>
        </div>
        
        {/* Dynamic Timing Display */}
        <div className="flex items-center gap-3 text-slate-400">
          <Clock size={14} />
          <span className="text-xs font-mono">
            {status === 'available' ? 'N/A' : status === 'maintenance' ? 'Offline' : (timeLeft || '-- : --')}
          </span>
        </div>
      </div>

      {priority && priority !== 'none' && (
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2">
          <CheckCircle2 size={12} className={priority === 'P1' ? 'text-red-500' : 'text-blue-500'} />
          <span className="text-[10px] uppercase font-bold tracking-tighter text-slate-500">
            {priority} Logic Active
          </span>
        </div>
      )}
    </motion.div>
  );
};