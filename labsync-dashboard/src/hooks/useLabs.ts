import { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../firebase';

// This is the "declaration" the error was complaining about
export interface Lab {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'maintenance';
  priority: 'P1' | 'P2' | 'P3' | 'none';
  occupiedBy?: string;
  timeLeft?: string;
}

export const useLabs = () => {
  const [labs, setLabs] = useState<Lab[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'labs'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const labsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Lab[];
      
      setLabs(labsData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { labs, loading };
};