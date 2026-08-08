'use client';

import { Cylinder } from '@/lib/mockData';
import { useLabContext } from '@/context/LabContext';
import { AlertTriangle, Droplet, Trash2, Edit2 } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './../ui/Modal';

export function CylinderCard({ cylinder }: { cylinder: Cylinder }) {
  const { updateCylinderPressure, updateCylinder, removeCylinder } = useLabContext();
  const [isUpdating, setIsUpdating] = useState(false);
  const [newPressure, setNewPressure] = useState(cylinder.currentPressure.toString());
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    name: cylinder.name,
    type: cylinder.type,
    maxPressure: cylinder.maxPressure,
    threshold: cylinder.threshold,
    installDate: cylinder.installDate || '',
  });

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCylinder(cylinder.id, {
      ...editData,
      maxPressure: Number(editData.maxPressure),
      threshold: Number(editData.threshold),
    });
    setIsEditModalOpen(false);
  };

  const percentage = Math.min(100, Math.max(0, (cylinder.currentPressure / cylinder.maxPressure) * 100));
  const isLow = cylinder.currentPressure < cylinder.threshold;

  const handleUpdate = () => {
    const pressure = parseFloat(newPressure);
    if (!isNaN(pressure) && pressure >= 0) {
      updateCylinderPressure(cylinder.id, pressure);
    }
    setIsUpdating(false);
  };

  return (
    <>
      <div className={`glass-panel rounded-2xl p-6 flex flex-col relative overflow-hidden transition-all duration-300 ${isLow ? 'ring-2 ring-[var(--danger)] shadow-lg shadow-red-500/20' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 pr-2">
          <h3 className="text-xl font-bold text-[var(--foreground)] pr-2 inline-block">
            {cylinder.name}
          </h3>
          <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-[var(--panel-bg)] text-gray-500 border border-[var(--glass-border)] ml-2 align-middle">
            {cylinder.type} Gas
          </span>
        </div>
        
        <div className="flex gap-2 items-center shrink-0">
          {isLow && (
            <div className="text-[var(--danger)] bg-red-100 dark:bg-red-900/30 p-2 rounded-full">
              <AlertTriangle size={20} className="animate-pulse" />
            </div>
          )}
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="text-gray-400 hover:text-[var(--slate-blue)] transition-colors p-2"
            title="Edit Cylinder"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to remove this cylinder?')) {
                removeCylinder(cylinder.id);
              }
            }}
            className="text-gray-400 hover:text-red-500 transition-colors p-2"
            title="Remove Cylinder"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="mt-4 flex-1">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Pressure Level</span>
          <span className={`text-2xl font-bold font-mono ${isLow ? 'text-[var(--danger)]' : 'text-[var(--foreground)]'}`}>
            {cylinder.currentPressure} <span className="text-sm font-normal text-gray-500">psi</span>
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${
              isLow ? 'bg-[var(--danger)]' : 
              percentage > 60 ? 'bg-[var(--emerald-green)]' : 'bg-[var(--warning)]'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        
      <div className="flex justify-between text-xs text-gray-400">
          <span>0 psi</span>
          <span>Max: {cylinder.maxPressure} psi</span>
        </div>
        
        {cylinder.installDate && (
          <div className="mt-4 pt-3 border-t border-[var(--glass-border)] flex justify-between items-center">
            <span className="text-xs text-gray-500">Installation Date</span>
            <span className="text-sm font-medium text-[var(--foreground)]">{cylinder.installDate}</span>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[var(--glass-border)]">
        {isUpdating ? (
          <div className="flex gap-2 items-center">
            <input 
              type="number" 
              value={newPressure}
              onChange={(e) => setNewPressure(e.target.value)}
              className="flex-1 bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              autoFocus
            />
            <button 
              onClick={handleUpdate}
              className="bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Save
            </button>
            <button 
              onClick={() => setIsUpdating(false)}
              className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-[var(--foreground)] px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsUpdating(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[var(--glass-border)] hover:bg-[var(--background)] transition-colors text-sm font-medium text-[var(--foreground)]"
          >
            <Droplet size={16} className="text-[var(--slate-blue)]" />
            Update Pressure / Log Change
          </button>
        )}
      </div>
    </div>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Cylinder"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cylinder Name</label>
            <input
              type="text"
              required
              value={editData.name}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
              <select
                value={editData.type}
                onChange={(e) => setEditData({ ...editData, type: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              >
                <option value="Carrier">Carrier</option>
                <option value="Reference">Reference</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Installation Date</label>
              <input
                type="date"
                required
                value={editData.installDate}
                onChange={(e) => setEditData({ ...editData, installDate: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Pressure (psi)</label>
              <input
                type="number"
                min="0"
                required
                value={editData.maxPressure}
                onChange={(e) => setEditData({ ...editData, maxPressure: Number(e.target.value) })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Low Pressure Alert (psi)</label>
              <input
                type="number"
                min="0"
                required
                value={editData.threshold}
                onChange={(e) => setEditData({ ...editData, threshold: Number(e.target.value) })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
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
    </>
  );
}
