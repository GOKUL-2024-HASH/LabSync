import { collection, addDoc, getDocs, deleteDoc, query } from 'firebase/firestore';
import { db } from '../firebase';

const labsToSeed = [
  { name: "Intelligence Lab 01", status: "occupied", priority: "P1", occupiedBy: "Placement Drive", timeLeft: "2h 15m" },
  { name: "Intelligence Lab 02", status: "available", priority: "none", occupiedBy: "", timeLeft: "" },
  { name: "COE Center 05", status: "occupied", priority: "P2", occupiedBy: "Final Year Project", timeLeft: "45m" },
  { name: "Academic Wing B", status: "available", priority: "none", occupiedBy: "", timeLeft: "" },
  { name: "Research Hub 09", status: "maintenance", priority: "none", occupiedBy: "Hardware Update", timeLeft: "5h" },
  { name: "Intelligence Lab 03", status: "available", priority: "none", occupiedBy: "", timeLeft: "" },
  { name: "Cyber Security Lab", status: "occupied", priority: "P3", occupiedBy: "Regular Class", timeLeft: "1h 10m" },
  { name: "Data Science Suite", status: "available", priority: "none", occupiedBy: "", timeLeft: "" },
];

export const seedDatabase = async () => {
  try {
    const labsCol = collection(db, 'labs');
    
    // Optional: Clear existing labs first to avoid duplicates
    const snapshot = await getDocs(query(labsCol));
    for (const doc of snapshot.docs) {
      await deleteDoc(doc.ref);
    }

    // Add new bulk data
    for (const lab of labsToSeed) {
      await addDoc(labsCol, lab);
    }

    alert("DATABASE SEEDED SUCCESSFULLY! 8 Labs online.");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};