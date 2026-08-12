'use client';

import { Instrument, InstrumentComment } from '@/lib/mockData';
import { useLabContext } from '@/context/LabContext';
import { Play, CheckCircle2, Settings, User, Wrench, Trash2, Edit2, Beaker, Clock, MessageSquare, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './../ui/Modal';
import { CountdownTimer } from './CountdownTimer';

export function InstrumentCard({ instrument }: { instrument: Instrument }) {
  const { updateInstrument, removeInstrument } = useLabContext();
  
  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(instrument.name);
  const [editError, setEditError] = useState('');

  // Start Run Modal State
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [startOperator, setStartOperator] = useState('');
  const [startSampleType, setStartSampleType] = useState('');
  const [startSamples, setStartSamples] = useState('1');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [startError, setStartError] = useState('');

  // Maintenance Modal State
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [maintContact, setMaintContact] = useState('');
  const [maintCause, setMaintCause] = useState('');
  const [maintError, setMaintError] = useState('');

  // Mark Available Modal State
  const [isAvailableModalOpen, setIsAvailableModalOpen] = useState(false);
  const [availSolution, setAvailSolution] = useState('');
  const [availError, setAvailError] = useState('');

  // Comments State
  const [newCommentText, setNewCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [showComments, setShowComments] = useState(false);

  const commentsArray = Array.isArray(instrument.comments) ? instrument.comments : [];

  // Helper to open Start Run Modal with default date & time (e.g., +2 hours)
  const openStartRunModal = () => {
    const now = new Date();
    const future = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
    
    setStartOperator(instrument.operator || '');
    setStartSampleType(instrument.sampleType || '');
    setStartSamples('1');
    setStartDate(future.toISOString().split('T')[0]);
    setStartTime(future.toTimeString().slice(0, 5)); // HH:MM
    setStartError('');
    setIsStartModalOpen(true);
  };

  const handleStartRunSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startOperator.trim()) {
      setStartError('Operator Name is required and cannot be left blank.');
      return;
    }
    if (!startSampleType.trim()) {
      setStartError('Sample Type is required and cannot be left blank.');
      return;
    }
    const numSamples = parseInt(startSamples, 10);
    if (isNaN(numSamples) || numSamples <= 0) {
      setStartError('Please enter a valid number of samples (at least 1).');
      return;
    }
    if (!startDate || !startTime) {
      setStartError('Please select both Calendar Date and Clock Time for estimated completion.');
      return;
    }

    const estimatedEnd = new Date(`${startDate}T${startTime}:00`);
    if (isNaN(estimatedEnd.getTime())) {
      setStartError('Invalid completion date/time specified.');
      return;
    }

    // Format human-readable expected time
    const formattedExpectedTime = estimatedEnd.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    updateInstrument(instrument.id, {
      status: 'In Use',
      operator: startOperator.trim(),
      sampleType: startSampleType.trim(),
      samples: numSamples,
      expectedTime: formattedExpectedTime,
      startTime: new Date().toISOString(),
      estimatedEndTime: estimatedEnd.toISOString(),
      comments: [],
    });

    setIsStartModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError('Instrument Name is required and cannot be left blank.');
      return;
    }
    updateInstrument(instrument.id, { name: editName.trim() });
    setIsEditModalOpen(false);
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

  const openMaintenanceModal = () => {
    setMaintContact('');
    setMaintCause('');
    setMaintError('');
    setIsMaintenanceModalOpen(true);
  };

  const handleMaintenanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintContact.trim()) {
      setMaintError('Contact Person for maintenance is required.');
      return;
    }
    if (!maintCause.trim()) {
      setMaintError('Cause of Problem is required.');
      return;
    }

    updateInstrument(instrument.id, {
      status: 'Maintenance',
      operator: 'Maintenance Staff',
      sampleType: 'N/A',
      contactPerson: maintContact.trim(),
      causeOfProblem: maintCause.trim(),
    });
    setIsMaintenanceModalOpen(false);
  };

  const openAvailableModal = () => {
    setAvailSolution('');
    setAvailError('');
    setIsAvailableModalOpen(true);
  };

  const handleAvailableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!availSolution.trim()) {
      setAvailError('Summary of Solution is required.');
      return;
    }

    updateInstrument(instrument.id, {
      status: 'Idle',
      operator: '',
      sampleType: '',
      summaryOfSolution: availSolution.trim(),
      contactPerson: null,
      causeOfProblem: null,
    });
    setIsAvailableModalOpen(false);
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
      operator: instrument.operator || 'Operator',
    };
    const updatedComments = [...commentsArray, newComment];
    updateInstrument(instrument.id, { comments: updatedComments });
    setNewCommentText('');
    setShowComments(true);
  };

  const statusColors = {
    'In Use': 'bg-[var(--emerald-green)] text-white shadow-[var(--emerald-dark)]',
    Idle: 'bg-gray-400 text-white',
    Maintenance: 'bg-[var(--warning)] text-white shadow-amber-600',
  };

  // Resolve target end time for CountdownTimer
  const resolvedTargetEndTime = instrument.estimatedEndTime || 
    (instrument.status === 'In Use' && instrument.startTime 
      ? new Date(new Date(instrument.startTime).getTime() + 2 * 60 * 60 * 1000).toISOString() 
      : null);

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
            onClick={() => {
              setEditName(instrument.name);
              setEditError('');
              setIsEditModalOpen(true);
            }}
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

      {/* Countdown Timer Display when instrument is In Use */}
      {instrument.status === 'In Use' && resolvedTargetEndTime && (
        <div className="mb-4">
          <CountdownTimer targetEndTime={resolvedTargetEndTime} />
        </div>
      )}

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

            {instrument.samples !== undefined && instrument.samples !== null && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Beaker size={16} className="mr-2 text-[var(--slate-blue)]" />
                <span className="font-medium text-[var(--foreground)] mr-1">Samples:</span> 
                {instrument.samples}
              </div>
            )}

            {instrument.expectedTime && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Clock size={16} className="mr-2 text-[var(--slate-blue)]" />
                <span className="font-medium text-[var(--foreground)] mr-1">Estimated Completion:</span> 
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
            onChange={(e) => {
              setNewCommentText(e.target.value);
              if (commentError) setCommentError('');
            }}
            className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] resize-none"
            rows={2}
            placeholder="Add a comment (compulsory prompt)..."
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
              className="text-xs px-3 py-1 bg-[var(--slate-blue)]/10 text-[var(--slate-blue)] hover:bg-[var(--slate-blue)] hover:text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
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
              onClick={openStartRunModal}
              className="flex items-center justify-center px-4 py-2 bg-[var(--slate-blue)] hover:bg-[var(--slate-blue-dark)] text-white rounded-lg transition-colors font-medium text-sm shadow-md shadow-blue-500/20"
            >
              <Play size={16} className="mr-2" />
              Start New Run
            </button>
            <button
              onClick={openMaintenanceModal}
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
            onClick={openAvailableModal}
            className="flex items-center justify-center px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium text-sm shadow-md"
          >
            <CheckCircle2 size={16} className="mr-2" />
            Mark Available
          </button>
        )}
      </div>

      {/* Edit Instrument Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Instrument"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Instrument Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                if (editError) setEditError('');
              }}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
              placeholder="Enter instrument name"
            />
            {editError && <p className="text-xs text-red-500 mt-1">{editError}</p>}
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

      {/* Start New Run Modal */}
      <Modal
        isOpen={isStartModalOpen}
        onClose={() => setIsStartModalOpen(false)}
        title={`Start New Run: ${instrument.name}`}
      >
        <form onSubmit={handleStartRunSubmit} className="space-y-4">
          {startError && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
              <AlertCircle size={16} className="shrink-0" />
              <span>{startError}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Operator Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={startOperator}
              onChange={(e) => {
                setStartOperator(e.target.value);
                if (startError) setStartError('');
              }}
              placeholder="e.g. Dr. Sanyal"
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sample Type <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={startSampleType}
              onChange={(e) => {
                setStartSampleType(e.target.value);
                if (startError) setStartError('');
              }}
              placeholder="e.g. Carbonate / Organic"
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Number of Samples <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              required
              value={startSamples}
              onChange={(e) => {
                setStartSamples(e.target.value);
                if (startError) setStartError('');
              }}
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Estimated Completion Time <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs text-gray-500 mb-1 block">Calendar Date</span>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (startError) setStartError('');
                  }}
                  className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
                />
              </div>
              <div>
                <span className="text-xs text-gray-500 mb-1 block">Clock Time</span>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    if (startError) setStartError('');
                  }}
                  className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsStartModalOpen(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--slate-blue)] text-white rounded-lg font-medium hover:bg-[var(--slate-blue-dark)] transition-colors shadow-md"
            >
              Start Run
            </button>
          </div>
        </form>
      </Modal>

      {/* Mark Maintenance Modal */}
      <Modal
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        title={`Mark Instrument Maintenance: ${instrument.name}`}
      >
        <form onSubmit={handleMaintenanceSubmit} className="space-y-4">
          {maintError && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
              <AlertCircle size={16} className="shrink-0" />
              <span>{maintError}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Contact Person <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={maintContact}
              onChange={(e) => {
                setMaintContact(e.target.value);
                if (maintError) setMaintError('');
              }}
              placeholder="e.g. Service Tech / Dr. Smith"
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Cause of Problem <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={maintCause}
              onChange={(e) => {
                setMaintCause(e.target.value);
                if (maintError) setMaintError('');
              }}
              placeholder="Describe the issue or maintenance reason..."
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] resize-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsMaintenanceModalOpen(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--warning)] text-white rounded-lg font-medium hover:bg-amber-600 transition-colors shadow-md"
            >
              Set Maintenance
            </button>
          </div>
        </form>
      </Modal>

      {/* Mark Available Modal */}
      <Modal
        isOpen={isAvailableModalOpen}
        onClose={() => setIsAvailableModalOpen(false)}
        title={`Mark Available: ${instrument.name}`}
      >
        <form onSubmit={handleAvailableSubmit} className="space-y-4">
          {availError && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
              <AlertCircle size={16} className="shrink-0" />
              <span>{availError}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Summary of Solution <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={availSolution}
              onChange={(e) => {
                setAvailSolution(e.target.value);
                if (availError) setAvailError('');
              }}
              placeholder="Describe what was fixed or done..."
              className="w-full bg-[var(--background)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--slate-blue)] resize-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAvailableModalOpen(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors shadow-md"
            >
              Mark Available
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
