'use client';

import { Instrument } from '@/lib/mockData';
import { useLabContext } from '@/context/LabContext';
import { Play, CheckCircle2, Settings, User, Wrench, Trash2, Edit2 } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './../ui/Modal';

export function InstrumentCard({ instrument }: { instrument: Instrument }) {
  const { updateInstrument, removeInstrument } = useLabContext();
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(instrument.name);

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim()) {
      updateInstrument(instrument.id, { name: editName.trim() });
      setIsEditModalOpen(false);
    }
  };

  const handleStartRun = () => {
    // Basic mock implementation for starting a run
    const operatorName = prompt('Enter Operator Name:');
    if (!operatorName) return;
    
    const sampleType = prompt('Enter Sample Type:');
    if (!sampleType) return;
    updateInstrument(instrument.id, {
      status: 'In Use',
      operator: operatorName,
      sampleType,
      startTime: new Date().toISOString(),
      estimatedEndTime: null,
    });
  };

  const handleMarkComplete = () => {
    updateInstrument(instrument.id, {
      status: 'Idle',
      operator: '',
      sampleType: '',
      startTime: null,
      estimatedEndTime: null,
    });
  };

  const statusColors = {
    'In Use': 'bg-[var(--emerald-green)] text-white shadow-[var(--emerald-dark)]',
    Idle: 'bg-gray-400 text-white',
    Maintenance: 'bg-[var(--warning)] text-white shadow-amber-600',
  };

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col h-full relative overflow-hidden group">
      {/* Status indicator line on top */}
      <div 
        className={`absolute top-0 left-0 right-0 h-1 ${
          instrument.status === 'In Use' ? 'bg-[var(--emerald-green)]' : 
          instrument.status === 'Maintenance' ? 'bg-[var(--warning)]' : 'bg-gray-400'
        }`} 
      />
      
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 pr-4">
          <h3 className="text-xl font-bold text-[var(--foreground)] pr-4 inline-block">
            {instrument.name}
          </h3>
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ml-2 align-middle ${
              statusColors[instrument.status]
            }`}
          >
            {instrument.status}
          </span>
        </div>
        <div className="flex items-center shrink-0">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="text-gray-400 hover:text-[var(--slate-blue)] transition-colors p-2"
            title="Edit Instrument"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to remove this instrument?')) {
                removeInstrument(instrument.id);
              }
            }}
            className="text-gray-400 hover:text-red-500 transition-colors p-2"
            title="Remove Instrument"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3">
        {instrument.status !== 'Idle' && (
          <>
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
              <User size={16} className="mr-2 text-[var(--slate-blue)]" />
              <span className="font-medium text-[var(--foreground)] mr-1">Operator:</span> 
              {instrument.operator}
            </div>
            
            {instrument.sampleType && instrument.sampleType !== 'N/A' && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Settings size={16} className="mr-2 text-[var(--slate-blue)]" />
                <span className="font-medium text-[var(--foreground)] mr-1">Sample:</span> 
                {instrument.sampleType}
              </div>
            )}
          </>
        )}

      </div>

      <div className="mt-6 pt-4 border-t border-[var(--glass-border)] flex flex-wrap justify-end gap-3">
        {instrument.status === 'Idle' && (
          <>
            <button
              onClick={handleStartRun}
              className="flex items-center justify-center px-4 py-2 bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] text-white rounded-lg transition-colors font-medium text-sm shadow-md shadow-blue-500/20"
            >
              <Play size={16} className="mr-2" />
              Start New Run
            </button>
            <button
              onClick={() => updateInstrument(instrument.id, { status: 'Maintenance', operator: 'Maintenance Staff', sampleType: 'N/A' })}
              className="flex items-center justify-center px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors font-medium text-sm"
            >
              <Wrench size={16} className="mr-2" />
              Mark Maintenance
            </button>
          </>
        )}
        {instrument.status === 'In Use' && (
          <button
            onClick={handleMarkComplete}
            className="flex items-center justify-center px-4 py-2 bg-[var(--emerald-green)] hover:bg-[var(--emerald-dark)] text-white rounded-lg transition-colors font-medium text-sm shadow-md shadow-emerald-500/20"
          >
            <CheckCircle2 size={16} className="mr-2" />
            Mark Complete
          </button>
        )}
        {instrument.status === 'Maintenance' && (
          <button
            onClick={() => updateInstrument(instrument.id, { status: 'Idle', operator: '', sampleType: '' })}
            className="flex items-center justify-center px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium text-sm shadow-md"
          >
            <CheckCircle2 size={16} className="mr-2" />
            Mark Available
          </button>
        )}
      </div>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Instrument"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Instrument Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--slate-blue)] text-white rounded-lg font-medium hover:bg-[var(--slate-blue-dark)] transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
