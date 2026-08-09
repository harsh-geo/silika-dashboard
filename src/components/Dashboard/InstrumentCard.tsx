'use client';

import { Instrument, InstrumentComment } from '@/lib/mockData';
import { useLabContext } from '@/context/LabContext';
import { Play, CheckCircle2, Settings, User, Wrench, Trash2, Edit2, Beaker, Clock, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Modal } from './../ui/Modal';

export function InstrumentCard({ instrument }: { instrument: Instrument }) {
  const { updateInstrument, removeInstrument } = useLabContext();
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(instrument.name);
  const [newCommentText, setNewCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const commentsArray = Array.isArray(instrument.comments) ? instrument.comments : [];

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim()) {
      if (confirm('Are you sure you want to save these changes?')) {
        updateInstrument(instrument.id, { name: editName.trim() });
        setIsEditModalOpen(false);
      }
    }
  };

  const handleStartRun = () => {
    const operatorName = prompt('Enter Operator Name:');
    if (!operatorName) return;
    
    const sampleType = prompt('Enter Sample Type:');
    if (!sampleType) return;
    
    const samplesStr = prompt('Enter number of samples:');
    const samples = samplesStr ? parseInt(samplesStr, 10) : undefined;
    
    const expectedTime = prompt('Enter expected time to finish (e.g., "2 hours"):');

    updateInstrument(instrument.id, {
      status: 'In Use',
      operator: operatorName,
      sampleType,
      samples: !isNaN(samples as number) ? samples : null,
      expectedTime: expectedTime || null,
      startTime: new Date().toISOString(),
      estimatedEndTime: null,
      comments: [],
    });
  };

  const handleMarkComplete = () => {
    if (confirm('Are you sure you want to mark this run as complete?')) {
      updateInstrument(instrument.id, {
        status: 'Idle',
        operator: '',
        sampleType: '',
        startTime: null,
        estimatedEndTime: null,
        comments: [],
        samples: null,
        expectedTime: null,
      });
      setShowComments(false);
    }
  };

  const handleMarkMaintenance = () => {
    const contactPerson = prompt('Enter Contact Person for maintenance:');
    const causeOfProblem = prompt('Enter Cause of Problem:');
    updateInstrument(instrument.id, { 
      status: 'Maintenance', 
      operator: 'Maintenance Staff', 
      sampleType: 'N/A',
      contactPerson: contactPerson || null,
      causeOfProblem: causeOfProblem || null
    });
  };

  const handleMarkAvailable = () => {
    const summaryOfSolution = prompt('Enter Summary of Solution:');
    updateInstrument(instrument.id, { 
      status: 'Idle', 
      operator: '', 
      sampleType: '',
      summaryOfSolution: summaryOfSolution || null,
      contactPerson: null,
      causeOfProblem: null
    });
  };

  const handlePostComment = () => {
    if (!newCommentText.trim()) return;
    const newComment: InstrumentComment = {
      id: `comment-${Date.now()}`,
      text: newCommentText.trim(),
      timestamp: new Date().toISOString(),
      operator: instrument.operator || 'Unknown'
    };
    const updatedComments = [...commentsArray, newComment];
    updateInstrument(instrument.id, { comments: updatedComments });
    setNewCommentText('');
    setShowComments(true); // show comments automatically when a new one is posted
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

            {instrument.samples !== undefined && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Beaker size={16} className="mr-2 text-[var(--slate-blue)]" />
                <span className="font-medium text-[var(--foreground)] mr-1">Samples:</span> 
                {instrument.samples}
              </div>
            )}

            {instrument.expectedTime && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Clock size={16} className="mr-2 text-[var(--slate-blue)]" />
                <span className="font-medium text-[var(--foreground)] mr-1">Expected Time:</span> 
                {instrument.expectedTime}
              </div>
            )}
            
            {instrument.status === 'Maintenance' && (
              <>
                {instrument.contactPerson && (
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <User size={16} className="mr-2 text-[var(--warning)]" />
                    <span className="font-medium text-[var(--foreground)] mr-1">Contact:</span> 
                    {instrument.contactPerson}
                  </div>
                )}
                {instrument.causeOfProblem && (
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <MessageSquare size={16} className="mr-2 text-[var(--warning)]" />
                    <span className="font-medium text-[var(--foreground)] mr-1">Cause:</span> 
                    {instrument.causeOfProblem}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {instrument.status === 'In Use' && (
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
              className="text-xs px-3 py-1 bg-[var(--slate-blue)]/10 text-[var(--slate-blue)] hover:bg-[var(--slate-blue)] hover:text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Post Comment
            </button>
          </div>
        </div>
      )}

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
              onClick={handleMarkMaintenance}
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
            onClick={handleMarkAvailable}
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
