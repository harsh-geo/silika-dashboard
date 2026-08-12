'use client';

import { Cylinder, InstrumentComment } from '@/lib/mockData';
import { useLabContext } from '@/context/LabContext';
import { AlertTriangle, Droplet, Trash2, Edit2, Clock, MapPin, User, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './../ui/Modal';

export function CylinderCard({ cylinder }: { cylinder: Cylinder }) {
  const { updateCylinder, removeCylinder } = useLabContext();
  const [isUpdating, setIsUpdating] = useState(false);
  const [newPressure, setNewPressure] = useState(cylinder.currentPressure.toString());
  const [showComments, setShowComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  
  const lastUpdated = cylinder.lastUpdated ? new Date(cylinder.lastUpdated) : null;
  const updateFrequencyDays = cylinder.updateFrequencyDays || 7;
  const daysSinceUpdate = lastUpdated ? (new Date().getTime() - lastUpdated.getTime()) / (1000 * 3600 * 24) : 0;
  const isOverdue = !!lastUpdated && daysSinceUpdate > updateFrequencyDays;

  const commentsArray = cylinder.comments || [];
  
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
    if (!editData.name.trim()) return;
    updateCylinder(cylinder.id, {
      ...editData,
      name: editData.name.trim(),
      maxPressure: Number(editData.maxPressure),
      threshold: Number(editData.threshold),
    });
    setIsEditModalOpen(false);
  };

  const percentage = Math.min(100, Math.max(0, (cylinder.currentPressure / cylinder.maxPressure) * 100));
  const isLow = cylinder.currentPressure < cylinder.threshold;

  const handleUpdate = () => {
    if (!newPressure || !newPressure.trim()) return;
    const pressure = parseFloat(newPressure);
    if (!isNaN(pressure) && pressure >= 0) {
      updateCylinder(cylinder.id, { 
        currentPressure: pressure,
        lastUpdated: new Date().toISOString()
      });
      setIsUpdating(false);
    }
  };

  const handlePostComment = () => {
    if (!newCommentText.trim()) return;
    const newComment: InstrumentComment = {
      id: `comment-${Date.now()}`,
      text: newCommentText.trim(),
      timestamp: new Date().toISOString(),
      operator: cylinder.operatorName || 'Unknown'
    };
    const updatedComments = [...commentsArray, newComment];
    updateCylinder(cylinder.id, { comments: updatedComments });
    setNewCommentText('');
    setShowComments(true);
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
          {isOverdue && !isLow && (
            <div className="text-[var(--warning)] bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded-full" title={`Pressure not updated in ${Math.round(daysSinceUpdate)} days`}>
              <Clock size={20} className="animate-pulse" />
            </div>
          )}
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
        {cylinder.labLocation && (
          <div className="mt-2 pt-2 border-t border-[var(--glass-border)] flex justify-between items-center">
            <span className="text-xs text-gray-500 flex items-center"><MapPin size={12} className="mr-1" /> Location</span>
            <span className="text-sm font-medium text-[var(--foreground)]">{cylinder.labLocation}</span>
          </div>
        )}
        {cylinder.operatorName && (
          <div className="mt-2 pt-2 border-t border-[var(--glass-border)] flex justify-between items-center">
            <span className="text-xs text-gray-500 flex items-center"><User size={12} className="mr-1" /> Operator</span>
            <span className="text-sm font-medium text-[var(--foreground)]">{cylinder.operatorName}</span>
          </div>
        )}
        {cylinder.lastUpdated && (
          <div className="mt-2 pt-2 border-t border-[var(--glass-border)] flex justify-between items-center">
            <span className="text-xs text-gray-500 flex items-center"><Clock size={12} className="mr-1" /> Last Updated</span>
            <span className={`text-sm font-medium ${isOverdue ? 'text-[var(--warning)]' : 'text-[var(--foreground)]'}`}>
              {lastUpdated?.toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--glass-border)]">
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
          onChange={(e) => setNewCommentText(e.target.value)}
          className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] resize-none"
          rows={2}
          placeholder="Add a new comment..."
        />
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

      <div className="mt-4 pt-4 border-t border-[var(--glass-border)]">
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
                <option value="Drying">Drying</option>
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
