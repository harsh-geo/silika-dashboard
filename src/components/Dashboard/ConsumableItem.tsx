'use client';

import { Consumable, InstrumentComment } from '@/lib/mockData';
import { useLabContext } from '@/context/LabContext';
import { Minus, AlertCircle, Trash2, Package, Edit2, User } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './../ui/Modal';

export function ConsumableItem({ item }: { item: Consumable }) {
  const { useConsumable, removeConsumable, updateConsumable } = useLabContext();
  
  // Use Item Modal state
  const [isUseModalOpen, setIsUseModalOpen] = useState(false);
  const [useAmount, setUseAmount] = useState('1');
  const [useUserName, setUseUserName] = useState('');
  const [useError, setUseError] = useState('');

  // Edit Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    name: item.name,
    unit: item.unit,
    stockLevel: item.stockLevel,
    minThreshold: item.minThreshold,
    category: item.category,
  });

  // Comments state
  const [showComments, setShowComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  
  const commentsArray = item.comments || [];

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editData.name.trim()) return;
    updateConsumable(item.id, {
      ...editData,
      name: editData.name.trim(),
      stockLevel: Number(editData.stockLevel),
      minThreshold: Number(editData.minThreshold),
    });
    setIsEditModalOpen(false);
  };

  const openUseModal = () => {
    setUseAmount('1');
    setUseUserName('');
    setUseError('');
    setIsUseModalOpen(true);
  };

  const handleUseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!useUserName.trim()) {
      setUseError('User name is required and cannot be left blank.');
      return;
    }
    const amount = parseInt(useAmount, 10);
    if (isNaN(amount) || amount <= 0 || amount > item.stockLevel) {
      setUseError(`Please enter a valid amount between 1 and ${item.stockLevel}.`);
      return;
    }

    useConsumable(item.id, amount, useUserName.trim());
    setIsUseModalOpen(false);
  };

  const handlePostComment = () => {
    if (!newCommentText.trim()) {
      setCommentError('Comment text cannot be left blank.');
      return;
    }
    setCommentError('');
    const newComment: InstrumentComment = {
      id: `comment-${Date.now()}`,
      text: newCommentText.trim(),
      timestamp: new Date().toISOString(),
      operator: 'Inventory Operator',
    };
    const updatedComments = [...commentsArray, newComment];
    updateConsumable(item.id, { comments: updatedComments });
    setNewCommentText('');
    setShowComments(true);
  };

  const isLow = item.stockLevel <= item.minThreshold;

  return (
    <>
      <div className={`glass-panel rounded-xl p-4 flex flex-col gap-4 transition-all duration-300 ${
        isLow ? 'border-l-4 border-l-[var(--danger)] bg-red-50/50 dark:bg-red-900/10' : 'border-l-4 border-l-transparent'
      }`}>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isLow ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
              <Package size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-[var(--foreground)]">{item.name}</h3>
              {isLow && (
                <div className="flex items-center text-xs text-[var(--danger)] mt-1">
                  <AlertCircle size={12} className="mr-1" />
                  Low Stock (Min: {item.minThreshold})
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="text-gray-400 hover:text-[var(--slate-blue)] transition-colors p-2"
              title="Edit Item"
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to remove this item?')) {
                  removeConsumable(item.id);
                }
              }}
              className="text-gray-400 hover:text-red-500 transition-colors p-2"
              title="Remove Item"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div className="flex items-baseline">
            <span className={`text-2xl font-bold font-mono ${isLow ? 'text-[var(--danger)]' : 'text-[var(--slate-blue)]'}`}>
              {item.stockLevel}
            </span>
            <span className="text-gray-500 ml-1.5 text-sm">{item.unit}</span>
          </div>
          <button
            onClick={openUseModal}
            disabled={item.stockLevel === 0}
            className="flex items-center justify-center bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded-lg transition-colors text-sm font-medium shadow-sm"
            title="Use item & record operator"
          >
            <Minus size={14} className="mr-1" />
            Use Item
          </button>
        </div>

        <div className="pt-3 border-t border-[var(--glass-border)]">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Comments</label>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-xs text-[var(--slate-blue)] hover:underline focus:outline-none"
            >
              {showComments ? 'Hide Comments' : `View Comments (${commentsArray.length})`}
            </button>
          </div>
          
          {showComments && (
            <div className="space-y-2 mb-3 max-h-40 overflow-y-auto pr-1">
              {commentsArray.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No comments yet.</p>
              ) : (
                commentsArray.map(c => (
                  <div key={c.id} className="bg-[var(--background)] p-2 rounded-lg border border-[var(--glass-border)] shadow-sm">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-[var(--foreground)]">{c.operator}</span>
                      <span className="text-[10px] text-gray-500">{new Date(c.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <p className="text-sm text-[var(--foreground)] whitespace-pre-wrap">{c.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          <textarea 
            value={newCommentText}
            onChange={(e) => {
              setNewCommentText(e.target.value);
              if (commentError) setCommentError('');
            }}
            className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] resize-none"
            rows={2}
            placeholder="Add a new comment..."
            required
          />
          {commentError && (
            <div className="flex items-center text-xs text-red-500 mt-1">
              <AlertCircle size={12} className="mr-1 shrink-0" />
              {commentError}
            </div>
          )}
          <div className="flex justify-end mt-2">
            <button 
              onClick={handlePostComment}
              disabled={!newCommentText.trim()}
              className="bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Post Comment
            </button>
          </div>
        </div>
      </div>

      {/* Modal to Use Consumable & Prompt User Name */}
      <Modal
        isOpen={isUseModalOpen}
        onClose={() => setIsUseModalOpen(false)}
        title={`Use Consumable: ${item.name}`}
      >
        <form onSubmit={handleUseSubmit} className="space-y-4">
          {useError && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
              <AlertCircle size={16} className="shrink-0" />
              <span>{useError}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              User Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={useUserName}
              onChange={(e) => {
                setUseUserName(e.target.value);
                if (useError) setUseError('');
              }}
              placeholder="e.g. Dr. Sanyal"
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Quantity to Use ({item.unit}) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max={item.stockLevel}
              required
              value={useAmount}
              onChange={(e) => {
                setUseAmount(e.target.value);
                if (useError) setUseError('');
              }}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsUseModalOpen(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--slate-blue)] text-white rounded-lg font-medium hover:bg-[var(--slate-blue-dark)] transition-colors shadow-md"
            >
              Confirm & Record Usage
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Consumable Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Consumable"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select
                value={editData.category}
                onChange={(e) => setEditData({ ...editData, category: e.target.value as any })}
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
                value={editData.unit}
                onChange={(e) => setEditData({ ...editData, unit: e.target.value })}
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Stock</label>
              <input
                type="number"
                min="0"
                required
                value={editData.stockLevel}
                onChange={(e) => setEditData({ ...editData, stockLevel: Number(e.target.value) })}
                className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Low Stock Threshold</label>
              <input
                type="number"
                min="0"
                required
                value={editData.minThreshold}
                onChange={(e) => setEditData({ ...editData, minThreshold: Number(e.target.value) })}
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
