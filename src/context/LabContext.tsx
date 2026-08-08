'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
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
  const [instruments, setInstruments] = useState<Instrument[]>(initialInstruments);
  const [cylinders, setCylinders] = useState<Cylinder[]>(initialCylinders);
  const [consumables, setConsumables] = useState<Consumable[]>(initialConsumables);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initialActivityLogs);

  // Load from localStorage on mount
  useEffect(() => {
    const storedInstruments = localStorage.getItem('silika_instruments');
    const storedCylinders = localStorage.getItem('silika_cylinders');
    const storedConsumables = localStorage.getItem('silika_consumables');
    const storedLogs = localStorage.getItem('silika_logs');

    if (storedInstruments) setInstruments(JSON.parse(storedInstruments));
    if (storedCylinders) setCylinders(JSON.parse(storedCylinders));
    if (storedConsumables) setConsumables(JSON.parse(storedConsumables));
    if (storedLogs) setActivityLogs(JSON.parse(storedLogs));
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    localStorage.setItem('silika_instruments', JSON.stringify(instruments));
  }, [instruments]);

  useEffect(() => {
    localStorage.setItem('silika_cylinders', JSON.stringify(cylinders));
  }, [cylinders]);

  useEffect(() => {
    localStorage.setItem('silika_consumables', JSON.stringify(consumables));
  }, [consumables]);

  useEffect(() => {
    localStorage.setItem('silika_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  const addActivityLog = (type: ActivityLog['type'], message: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      message,
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  const updateInstrument = (id: string, updates: Partial<Instrument>) => {
    setInstruments((prev) =>
      prev.map((inst) => (inst.id === id ? { ...inst, ...updates } : inst))
    );
    if (updates.status) {
      let msg = `Instrument ${id} status changed to ${updates.status}`;
      if (updates.status === 'In Use' && updates.operator) {
        msg = `${updates.operator} started run on ${id}.`;
      }
      addActivityLog('Instrument', msg);
    }
  };

  const addInstrument = (instrument: Omit<Instrument, 'id'>) => {
    const newId = `inst-${Date.now()}`;
    const newInst: Instrument = { ...instrument, id: newId };
    setInstruments((prev) => [...prev, newInst]);
    addActivityLog('Instrument', `New instrument added: ${instrument.name}`);
  };

  const removeInstrument = (id: string) => {
    setInstruments((prev) => prev.filter((inst) => inst.id !== id));
  };

  const addCylinder = (cylinder: Omit<Cylinder, 'id'>) => {
    const newId = `cyl-${Date.now()}`;
    const newCyl: Cylinder = { ...cylinder, id: newId };
    setCylinders((prev) => [...prev, newCyl]);
  };

  const updateCylinderPressure = (id: string, newPressure: number) => {
    setCylinders((prev) =>
      prev.map((cyl) => (cyl.id === id ? { ...cyl, currentPressure: newPressure } : cyl))
    );
  };

  const updateCylinder = (id: string, updates: Partial<Cylinder>) => {
    setCylinders((prev) =>
      prev.map((cyl) => (cyl.id === id ? { ...cyl, ...updates } : cyl))
    );
  };

  const removeCylinder = (id: string) => {
    setCylinders((prev) => prev.filter((cyl) => cyl.id !== id));
  };

  const addConsumable = (consumable: Omit<Consumable, 'id'>) => {
    const newId = `cons-${Date.now()}`;
    const newCons: Consumable = { ...consumable, id: newId };
    setConsumables((prev) => [...prev, newCons]);
  };

  const useConsumable = (id: string, amount: number) => {
    setConsumables((prev) =>
      prev.map((cons) =>
        cons.id === id
          ? { ...cons, stockLevel: Math.max(0, cons.stockLevel - amount) }
          : cons
      )
    );
  };

  const updateConsumable = (id: string, updates: Partial<Consumable>) => {
    setConsumables((prev) =>
      prev.map((cons) => (cons.id === id ? { ...cons, ...updates } : cons))
    );
  };

  const removeConsumable = (id: string) => {
    setConsumables((prev) => prev.filter((cons) => cons.id !== id));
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
