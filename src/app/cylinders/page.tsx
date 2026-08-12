'use client';

import { useLabContext } from '@/context/LabContext';
import { CylinderCard } from '@/components/Dashboard/CylinderCard';
import { Modal } from '@/components/ui/Modal';
import { Cylinder, Plus } from 'lucide-react';
import { useState } from 'react';

export default function CylindersPage() {
  const { cylinders, addCylinder } = useLabContext();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Carrier',
    installDate: new Date().toISOString().split('T')[0],
    labLocation: 'E043',
    operatorName: '',
    updateFrequencyDays: 7,
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.operatorName.trim()) return;
    
    addCylinder({
      name: formData.name.trim(),
      type: formData.type,
      currentPressure: 2000,
      maxPressure: 2000,
      threshold: 200,
      installDate: formData.installDate,
      labLocation: formData.labLocation as 'E043' | 'E138',
      operatorName: formData.operatorName.trim(),
      updateFrequencyDays: formData.updateFrequencyDays,
      lastUpdated: new Date().toISOString(),
      comments: []
    });
    
    setIsAddModalOpen(false);
    setFormData({ name: '', type: 'Carrier', installDate: new Date().toISOString().split('T')[0], labLocation: 'E043', operatorName: '', updateFrequencyDays: 7 });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--glass-border)]">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[var(--slate-blue)]/10 rounded-xl text-[var(--slate-blue)]">
            <Cylinder size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">Gas Cylinders Tracker</h2>
            <p className="text-gray-500 mt-1">Monitor carrier and reference gases</p>
          </div>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center px-4 py-2 bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] text-white rounded-lg transition-colors font-medium text-sm shadow-md"
        >
          <Plus size={16} className="mr-2" />
          Add Cylinder
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {cylinders.map((cylinder) => (
          <CylinderCard key={cylinder.id} cylinder={cylinder} />
        ))}
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Cylinder"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cylinder Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              placeholder="e.g., High-Purity Helium"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              >
                <option value="Carrier">Carrier</option>
                <option value="Reference">Reference</option>
                <option value="Drying">Drying</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Installation Date</label>
              <input
                type="date"
                required
                value={formData.installDate}
                onChange={(e) => setFormData({ ...formData, installDate: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Lab Location</label>
              <select
                value={formData.labLocation}
                onChange={(e) => setFormData({ ...formData, labLocation: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              >
                <option value="E043">E043</option>
                <option value="E138">E138</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Operator Name</label>
              <input
                type="text"
                required
                value={formData.operatorName}
                onChange={(e) => setFormData({ ...formData, operatorName: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
                placeholder="e.g., Dr. Smith"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Update Frequency (Days)</label>
            <input
              type="number"
              min="1"
              required
              value={formData.updateFrequencyDays}
              onChange={(e) => setFormData({ ...formData, updateFrequencyDays: parseInt(e.target.value) || 1 })}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              placeholder="e.g., 7"
            />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--slate-blue)] text-white rounded-lg font-medium hover:bg-[var(--slate-blue-dark)] transition-colors"
            >
              Add Cylinder
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
