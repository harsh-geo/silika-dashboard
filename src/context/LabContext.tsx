'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, orderBy, getDocs } from 'firebase/firestore';
import {
  Instrument,
  Cylinder,
  Consumable,
  ActivityLog,
  initialInstruments,
  initialCylinders,
  initialConsumables,
  initialActivityLogs,
} from '@/lib/mockData';

interface LabContextType {
  instruments: Instrument[];
  cylinders: Cylinder[];
  consumables: Consumable[];
  activityLogs: ActivityLog[];
  updateInstrument: (id: string, updates: Partial<Instrument>) => void;
  addInstrument: (instrument: Omit<Instrument, 'id'>) => void;
  removeInstrument: (id: string) => void;
  addCylinder: (cylinder: Omit<Cylinder, 'id'>) => void;
  updateCylinderPressure: (id: string, newPressure: number) => void;
  updateCylinder: (id: string, updates: Partial<Cylinder>) => void;
  removeCylinder: (id: string) => void;
  addConsumable: (consumable: Omit<Consumable, 'id'>) => void;
  useConsumable: (id: string, amount: number) => void;
  updateConsumable: (id: string, updates: Partial<Consumable>) => void;
  removeConsumable: (id: string) => void;
  addActivityLog: (type: ActivityLog['type'], message: string) => void;
}

const LabContext = createContext<LabContextType | undefined>(undefined);

export function LabProvider({ children }: { children: React.ReactNode }) {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [cylinders, setCylinders] = useState<Cylinder[]>([]);
  const [consumables, setConsumables] = useState<Consumable[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Firestore with mock data if empty
  useEffect(() => {
    const seedData = async () => {
      const instSnap = await getDocs(collection(db, 'instruments'));
      if (instSnap.empty) {
        initialInstruments.forEach(inst => setDoc(doc(db, 'instruments', inst.id), inst));
        initialCylinders.forEach(cyl => setDoc(doc(db, 'cylinders', cyl.id), cyl));
        initialConsumables.forEach(cons => setDoc(doc(db, 'consumables', cons.id), cons));
        initialActivityLogs.forEach(log => setDoc(doc(db, 'activityLogs', log.id), log));
      }
      setIsInitialized(true);
    };
    
    seedData();
  }, []);

  // Set up real-time listeners
  useEffect(() => {
    if (!isInitialized) return;

    const unsubInstruments = onSnapshot(collection(db, 'instruments'), (snapshot) => {
      const data: Instrument[] = [];
      snapshot.forEach((doc) => data.push(doc.data() as Instrument));
      setInstruments(data);
    });

    const unsubCylinders = onSnapshot(collection(db, 'cylinders'), (snapshot) => {
      const data: Cylinder[] = [];
      snapshot.forEach((doc) => data.push(doc.data() as Cylinder));
      setCylinders(data);
    });

    const unsubConsumables = onSnapshot(collection(db, 'consumables'), (snapshot) => {
      const data: Consumable[] = [];
      snapshot.forEach((doc) => data.push(doc.data() as Consumable));
      setConsumables(data);
    });

    const qLogs = query(collection(db, 'activityLogs'), orderBy('timestamp', 'desc'));
    const unsubLogs = onSnapshot(qLogs, (snapshot) => {
      const data: ActivityLog[] = [];
      snapshot.forEach((doc) => data.push(doc.data() as ActivityLog));
      setActivityLogs(data);
    });

    return () => {
      unsubInstruments();
      unsubCylinders();
      unsubConsumables();
      unsubLogs();
    };
  }, [isInitialized]);

  const addActivityLog = async (type: ActivityLog['type'], message: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      message,
    };
    await setDoc(doc(db, 'activityLogs', newLog.id), newLog);
  };

  const updateInstrument = async (id: string, updates: Partial<Instrument>) => {
    await updateDoc(doc(db, 'instruments', id), updates);
    if (updates.status) {
      let msg = `Instrument ${id} status changed to ${updates.status}`;
      if (updates.status === 'In Use' && updates.operator) {
        msg = `${updates.operator} started run on ${id}.`;
      }
      addActivityLog('Instrument', msg);
    }
  };

  const addInstrument = async (instrument: Omit<Instrument, 'id'>) => {
    const newId = `inst-${Date.now()}`;
    const newInst: Instrument = { ...instrument, id: newId };
    await setDoc(doc(db, 'instruments', newId), newInst);
    addActivityLog('Instrument', `New instrument added: ${instrument.name}`);
  };

  const removeInstrument = async (id: string) => {
    await deleteDoc(doc(db, 'instruments', id));
  };

  const addCylinder = async (cylinder: Omit<Cylinder, 'id'>) => {
    const newId = `cyl-${Date.now()}`;
    const newCyl: Cylinder = { ...cylinder, id: newId };
    await setDoc(doc(db, 'cylinders', newId), newCyl);
  };

  const updateCylinderPressure = async (id: string, newPressure: number) => {
    await updateDoc(doc(db, 'cylinders', id), { currentPressure: newPressure });
  };

  const updateCylinder = async (id: string, updates: Partial<Cylinder>) => {
    await updateDoc(doc(db, 'cylinders', id), updates);
  };

  const removeCylinder = async (id: string) => {
    await deleteDoc(doc(db, 'cylinders', id));
  };

  const addConsumable = async (consumable: Omit<Consumable, 'id'>) => {
    const newId = `cons-${Date.now()}`;
    const newCons: Consumable = { ...consumable, id: newId };
    await setDoc(doc(db, 'consumables', newId), newCons);
  };

  const useConsumable = async (id: string, amount: number) => {
    const cons = consumables.find((c) => c.id === id);
    if (cons) {
      await updateDoc(doc(db, 'consumables', id), {
        stockLevel: Math.max(0, cons.stockLevel - amount)
      });
    }
  };

  const updateConsumable = async (id: string, updates: Partial<Consumable>) => {
    await updateDoc(doc(db, 'consumables', id), updates);
  };

  const removeConsumable = async (id: string) => {
    await deleteDoc(doc(db, 'consumables', id));
  };

  return (
    <LabContext.Provider
      value={{
        instruments,
        cylinders,
        consumables,
        activityLogs,
        updateInstrument,
        addInstrument,
        removeInstrument,
        addCylinder,
        updateCylinderPressure,
        updateCylinder,
        removeCylinder,
        addConsumable,
        useConsumable,
        updateConsumable,
        removeConsumable,
        addActivityLog,
      }}
    >
      {children}
    </LabContext.Provider>
  );
}

export function useLabContext() {
  const context = useContext(LabContext);
  if (context === undefined) {
    throw new Error('useLabContext must be used within a LabProvider');
  }
  return context;
}
