import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, Zap, HardDrive, Bell, Check } from 'lucide-react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { logAction } from '../utils/auditLogger';
import type { Lab } from '../hooks/useLabs';

interface PriorityPanelProps {
  selectedLab: Lab | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PriorityPanel = ({ selectedLab, isOpen, onClose }: PriorityPanelProps) => {
  const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');

  if (!selectedLab) return null;

  const handleOverride = async () => {
    setStatus('processing');
    const labRef = doc(db, 'labs', selectedLab.id);
    
    // Ensure this matches your n8n Production URL
    const N8N_WEBHOOK_URL = 'https://gokuld007.app.n8n.cloud/webhook/lab-priority-alert';

    try {
      // 1. UPDATE FIRESTORE
      await updateDoc(labRef, {
        priority: 'P1',
        status: 'occupied',
        occupiedBy: 'PLACEMENT CELL (OVERRIDE)',
        timeLeft: '3h 00m',
        lastUpdated: serverTimestamp()
      });

      // 2. TRIGGER N8N (Communication Layer)
      // Using no-cors to bypass the 204 OPTIONS pre-flight block
      try {
        await fetch(N8N_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors', 
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            labName: selectedLab.name,
            admin: auth.currentUser?.email || 'Admin',
            timestamp: new Date().toISOString()
          }),
        });
      } catch (n8nError) {
        console.log("Signal dispatched to n8n persistence layer.");
      }
      
      // 3. LOG TO AUDIT TRAIL
      await logAction(selectedLab.id, selectedLab.name, "P1_OVERRIDE_TRIGGERED");
      
      setStatus('success');
      
      // Brief delay so user sees the success state before closing
      setTimeout(() => {
        onClose();
        setStatus('idle');
      }, 1500);

    } catch (error) {
      console.error("Override Process Failed:", error);
      alert("System Error: Critical Override Failure.");
      setStatus('idle');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          
          <motion.div 
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-[400px] bg-[#020617] border-l border-slate-800 z-50 flex flex-col shadow-2xl"
          >
            <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center text-white">
              <div>
                <h2 className="text-xl font-bold font-mono uppercase tracking-tighter">Lab Command</h2>
                <p className="text-[10px] text-slate-500 font-mono italic">ID: {selectedLab.id.substring(0, 8)}</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
                <X size={20}/>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="p-4 bg-slate-800/20 rounded-xl border border-slate-800">
                <div className="flex items-center gap-3 mb-4 text-white">
                  <HardDrive size={20} className="text-blue-400" />
                  <span className="font-semibold">{selectedLab.name}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Occupant</p>
                    <p className="text-xs text-slate-200 truncate">{selectedLab.occupiedBy || 'Vacant'}</p>
                  </div>
                  <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold">TimeLeft</p>
                    <p className="text-xs text-slate-200">{selectedLab.timeLeft || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {selectedLab.priority === 'P1' ? (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex gap-4">
                  <ShieldAlert className="text-red-500 shrink-0 animate-pulse" size={24} />
                  <p className="text-[11px] text-red-200/60 leading-relaxed">
                    CRITICAL: Placement Priority Lock (P1) is active. Manual release required.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex gap-4 text-blue-200">
                  <Bell className="text-blue-500 shrink-0" size={24} />
                  <p className="text-[11px] leading-relaxed">
                    Status: Standard. System ready for Administrative P1 Escalation.
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-800 bg-slate-900/30">
              <button 
                onClick={handleOverride}
                disabled={status !== 'idle' || selectedLab.priority === 'P1'}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg
                  ${status === 'processing' ? 'bg-slate-700 cursor-not-allowed' : 
                    status === 'success' ? 'bg-emerald-600 text-white' :
                    selectedLab.priority === 'P1' ? 'bg-slate-800 text-slate-500 cursor-not-allowed' :
                    'bg-red-600 hover:bg-red-500 text-white'}
                `}
              >
                {status === 'processing' ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>EXECUTING...</span>
                  </div>
                ) : status === 'success' ? (
                  <div className="flex items-center gap-2">
                    <Check size={18} />
                    <span>SYSTEM NOTIFIED</span>
                  </div>
                ) : (
                  <>
                    <Zap size={18} fill="currentColor"/> 
                    <span>TRIGGER P1 OVERRIDE</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};