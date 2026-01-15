import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export const logAction = async (labId: string, labName: string, actionType: string) => {
  try {
    await addDoc(collection(db, 'logs'), {
      labId,
      labName,
      actionType, 
      timestamp: serverTimestamp(),
      status: "SUCCESS"
    });
  } catch (error) {
    console.error("Audit Logging Failed:", error);
  }
};