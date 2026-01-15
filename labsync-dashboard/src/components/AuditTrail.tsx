import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Terminal } from 'lucide-react';

export const AuditTrail = () => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'logs'), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="mt-8 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      <div className="bg-slate-800/50 px-4 py-2 border-b border-slate-700 flex items-center gap-2">
        <Terminal size={14} className="text-blue-400" />
        <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-widest">System Audit Logs</span>
      </div>
      <div className="p-4 font-mono text-[11px] h-40 overflow-y-auto space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 border-l-2 border-blue-500/30 pl-3">
            <span className="text-blue-500/50">[{log.timestamp?.toDate().toLocaleTimeString() || 'SYNC'}]</span>
            <span className="text-slate-300">Facility <span className="text-white">"{log.labName}"</span>: {log.actionType}</span>
          </div>
        ))}
      </div>
    </div>
  );
};