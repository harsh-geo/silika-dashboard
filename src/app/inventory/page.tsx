'use client';

import { useLabContext } from '@/context/LabContext';
import { ConsumableItem } from '@/components/Dashboard/ConsumableItem';
import { Modal } from '@/components/ui/Modal';
import { Beaker, Plus, Search, Filter } from 'lucide-react';
import { useState } from 'react';

export default function InventoryPage() {
  const { consumables, addConsumable } = useLabContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    unit: 'pcs',
    stockLevel: 0,
    minThreshold: 5,
    category: 'Glassware' as 'Glassware' | 'Chemicals' | 'Other',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    addConsumable({
      name: formData.name.trim(),
      unit: formData.unit,
      stockLevel: Number(formData.stockLevel),
      minThreshold: Number(formData.minThreshold),
      category: formData.category,
    });
    
    setIsAddModalOpen(false);
    setFormData({ name: '', unit: 'pcs', stockLevel: 0, minThreshold: 5, category: 'Glassware' });
  };



  const filteredConsumables = consumables.filter((c) => {
    // 1. Search Query
    if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    // 2. Category Filter
    if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
    
    // 3. Stock Status Filter
    if (stockFilter === 'In Stock' && c.stockLevel <= c.minThreshold) return false;
    if (stockFilter === 'Low Stock' && (c.stockLevel > c.minThreshold || c.stockLevel === 0)) return false;
    if (stockFilter === 'Out of Stock' && c.stockLevel > 0) return false;
    
    return true;
  });

  const glassware = filteredConsumables.filter((c) => c.category === 'Glassware');
  const chemicals = filteredConsumables.filter((c) => c.category === 'Chemicals');
  const others = filteredConsumables.filter((c) => c.category === 'Other');

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--glass-border)]">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[var(--slate-blue)]/10 rounded-xl text-[var(--slate-blue)]">
            <Beaker size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">Consumables Inventory</h2>
            <p className="text-gray-500 mt-1">Track and manage lab supplies and standards</p>
          </div>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center px-4 py-2 bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] text-white rounded-lg transition-colors font-medium text-sm shadow-md"
        >
          <Plus size={16} className="mr-2" />
          Add Item
        </button>
      </header>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 py-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--panel-bg)] border border-[var(--glass-border)] rounded-lg text-[var(--foreground)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="relative flex items-center">
            <Filter size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-[var(--panel-bg)] border border-[var(--glass-border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] appearance-none"
            >
              <option value="All">All Categories</option>
              <option value="Glassware">Glassware</option>
              <option value="Chemicals">Chemicals & Standards</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="relative flex items-center">
            <Filter size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-[var(--panel-bg)] border border-[var(--glass-border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] appearance-none"
            >
              <option value="All">All Stock Levels</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-8 pt-2">
        {(categoryFilter === 'All' || categoryFilter === 'Glassware') && (
          <section>
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-4 border-b border-[var(--glass-border)] pb-2">Glassware</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {glassware.map((item) => (
                <ConsumableItem key={item.id} item={item} />
              ))}
              {glassware.length === 0 && <p className="text-gray-500">No glassware matching your filters.</p>}
            </div>
          </section>
        )}

        {(categoryFilter === 'All' || categoryFilter === 'Chemicals') && (
          <section>
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-4 border-b border-[var(--glass-border)] pb-2">Chemicals & Standards</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chemicals.map((item) => (
                <ConsumableItem key={item.id} item={item} />
              ))}
              {chemicals.length === 0 && <p className="text-gray-500">No chemicals matching your filters.</p>}
            </div>
          </section>
        )}
        
        {(categoryFilter === 'All' || categoryFilter === 'Other') && others.length > 0 && (
          <section>
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-4 border-b border-[var(--glass-border)] pb-2">Other</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {others.map((item) => (
                <ConsumableItem key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Consumable"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              placeholder="e.g., Silver Wool"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              >
                <option value="Glassware">Glassware</option>
                <option value="Chemicals">Chemicals & Standards</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Unit of Measurement</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              >
                <option value="pcs">Pieces (pcs)</option>
                <option value="g">Grams (g)</option>
                <option value="vials">Vials</option>
                <option value="ml">Milliliters (ml)</option>
                <option value="packs">Packs</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Initial Stock</label>
              <input
                type="number"
                min="0"
                required
                value={formData.stockLevel}
                onChange={(e) => setFormData({ ...formData, stockLevel: Number(e.target.value) })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Low Stock Threshold</label>
              <input
                type="number"
                min="0"
                required
                value={formData.minThreshold}
                onChange={(e) => setFormData({ ...formData, minThreshold: Number(e.target.value) })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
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
              Add Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
