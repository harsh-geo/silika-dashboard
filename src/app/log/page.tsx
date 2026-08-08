'use client';

import { useLabContext } from '@/context/LabContext';
import { ClipboardList, Activity, Cylinder, Beaker } from 'lucide-react';

export default function LogPage() {
  const { activityLogs } = useLabContext();

  const getIcon = (type: string) => {
    switch (type) {
      case 'Instrument':
        return <Activity size={18} className="text-blue-500" />;
      case 'Cylinder':
        return <Cylinder size={18} className="text-amber-500" />;
      case 'Inventory':
        return <Beaker size={18} className="text-emerald-500" />;
      default:
        return <ClipboardList size={18} className="text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <header className="flex items-center gap-3 pb-4 border-b border-[var(--glass-border)] shrink-0">
        <div className="p-3 bg-[var(--slate-blue)]/10 rounded-xl text-[var(--slate-blue)]">
          <ClipboardList size={28} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">Activity Log</h2>
          <p className="text-gray-500 mt-1">Chronological feed of lab operations</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto glass-panel rounded-2xl p-6 relative">
        {activityLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <ClipboardList size={48} className="mb-4 opacity-20" />
            <p>No activity logged yet.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-[var(--glass-border)] ml-3 space-y-8 pb-4">
            {activityLogs.map((log) => {
              const date = new Date(log.timestamp);
              const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const formattedDate = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

              return (
                <div key={log.id} className="relative pl-6">
                  {/* Timeline dot */}
                  <div className="absolute -left-[9px] top-1 bg-[var(--panel-bg)] rounded-full p-0.5 border border-[var(--glass-border)] shadow-sm">
                    {getIcon(log.type)}
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 bg-[var(--background)] p-4 rounded-xl border border-[var(--glass-border)]">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">
                        {log.type}
                      </span>
                      <p className="text-[var(--foreground)] font-medium">{log.message}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-[var(--slate-blue)]">{formattedTime}</div>
                      <div className="text-xs text-gray-500">{formattedDate}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
