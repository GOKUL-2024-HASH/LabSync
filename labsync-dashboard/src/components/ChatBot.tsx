import { useState } from 'react';
import { MessageSquare, Send, X, Bot, ListFilter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase'; 
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "LabSync Controller Online. Manage lab states or click below to check vacancies." }
  ]);

  const handleDatabaseAction = async (userInput: string) => {
    try {
      const snapshot = await getDocs(collection(db, "labs"));
      const allLabs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const lowerInput = userInput.toLowerCase();

      // 1. QUERY: List Available Labs
      if (lowerInput.includes("vacant") || lowerInput.includes("free") || lowerInput.includes("show")) {
        const vacantLabs = allLabs.filter((l: any) => l.status === "available").map((l: any) => l.name);
        return vacantLabs.length > 0 ? `LIST:${vacantLabs.join(", ")}` : "NONE_FREE";
      }

      // 2. IDENTIFY TARGET: Fuzzy match lab name
      const targetLab: any = allLabs.find((l: any) => lowerInput.includes(l.name.toLowerCase()));
      if (!targetLab) return "NOT_FOUND";

      const labRef = doc(db, "labs", targetLab.id);

      // 3. EXECUTE ACTIONS
      if (lowerInput.includes("maintenance") || lowerInput.includes("repair")) {
        await updateDoc(labRef, { status: "maintenance", occupiedBy: "System Tech", timeLeft: "Offline" });
        return `MAINTENANCE:${targetLab.name}`;
      } 
      else if (lowerInput.includes("reset") || lowerInput.includes("unbook")) {
        await updateDoc(labRef, { status: "available", occupiedBy: "", timeLeft: "" });
        return `RESET:${targetLab.name}`;
      } 
      else if (lowerInput.includes("book")) {
        const timeRegex = /(\d{1,2}.*(?:am|pm|hrs|hours|to|-).*)/i;
        const timeMatch = userInput.match(timeRegex);
        const timing = timeMatch ? timeMatch[0] : "Session Active";
        await updateDoc(labRef, { status: "occupied", occupiedBy: "AI System", timeLeft: timing });
        return `BOOKED:${targetLab.name}:${timing}`;
      }
      return "UNKNOWN";
    } catch (e) { return "DB_ERROR"; }
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setIsTyping(true);
    setInput('');

    try {
      const result = await handleDatabaseAction(text);
      let context = "";

      // Map DB results to AI system context
      if (result.startsWith("LIST")) context = `Available labs: ${result.split(":")[1]}.`;
      else if (result === "NONE_FREE") context = "No labs are currently free.";
      else if (result.startsWith("BOOKED")) context = `${result.split(":")[1]} booked for ${result.split(":")[2]}. Status is 'occupied'.`;
      else if (result.startsWith("RESET")) context = `${result.split(":")[1]} is now 'available'. UI shows 'Vacant'.`;
      else if (result.startsWith("MAINTENANCE")) context = `${result.split(":")[1]} is under maintenance. UI shows 'Under Repair'.`;
      else context = "Action failed or lab not found.";

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { 
              role: "system", 
              content: `You are LabSync AI. DB_RESULT: ${context}. Confirm the action. 
              Mention specifically if a lab is now 'available', 'occupied', or under 'maintenance'.` 
            },
            { role: "user", content: text }
          ]
        })
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.choices[0].message.content }]);
    } catch { 
      setMessages(prev => [...prev, { role: 'bot', text: "Service Sync Error." }]); 
    } finally { setIsTyping(false); }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-4 w-80 h-[480px] bg-[#0a0f1e] border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="p-3 bg-blue-600 flex justify-between items-center text-white">
              <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2"><Bot size={14}/> Lab Controller</span>
              <button onClick={() => setIsOpen(false)}><X size={18}/></button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/40">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-xl text-[11px] ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isTyping && <div className="text-[10px] text-blue-400 animate-pulse font-mono">DB_UPDATE_ACTIVE...</div>}
            </div>

            {/* QUICK ACTION BUTTON */}
            <div className="px-3 pb-2 flex gap-2">
              <button 
                onClick={() => handleSend("Show vacant labs")} 
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[9px] px-3 py-1.5 rounded-full border border-slate-700 transition-colors"
              >
                <ListFilter size={10} /> List Vacant Labs
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 bg-slate-950 text-white text-xs p-2 rounded-lg border border-slate-800 outline-none" placeholder="Book, Reset, or Repair lab..." />
              <button type="submit" className="bg-blue-600 p-2 rounded-lg text-white"><Send size={14}/></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setIsOpen(!isOpen)} className="p-4 rounded-full bg-blue-600 text-white shadow-xl hover:scale-105 transition-all">
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};