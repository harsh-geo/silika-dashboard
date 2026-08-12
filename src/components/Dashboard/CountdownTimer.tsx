'use client';

import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface CountdownTimerProps {
  targetEndTime: string;
}

export function CountdownTimer({ targetEndTime }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isOverdue: boolean;
    totalSeconds: number;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOverdue: false,
    totalSeconds: 0,
  });

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(targetEndTime).getTime();
      const now = new Date().getTime();
      
      if (isNaN(target)) {
        return;
      }

      const diff = target - now;
      const isOverdue = diff < 0;
      const absDiff = Math.abs(diff);

      const totalSeconds = Math.floor(absDiff / 1000);
      const days = Math.floor(totalSeconds / (3600 * 24));
      const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        isOverdue,
        totalSeconds,
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [targetEndTime]);

  const pad = (num: number) => String(num).padStart(2, '0');

  const formatTimeDisplay = () => {
    const { days, hours, minutes, seconds } = timeLeft;
    if (days > 0) {
      return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
    }
    if (hours > 0) {
      return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
    }
    return `${pad(minutes)}m ${pad(seconds)}s`;
  };

  const isLowTime = !timeLeft.isOverdue && timeLeft.totalSeconds <= 15 * 60; // less than 15 mins

  if (timeLeft.isOverdue) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 font-mono text-sm font-semibold animate-pulse">
        <AlertTriangle size={16} className="shrink-0 text-red-500" />
        <span>Overdue by {formatTimeDisplay()}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold transition-colors ${
        isLowTime
          ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
          : 'bg-[var(--slate-blue)]/10 border-[var(--slate-blue)]/30 text-[var(--slate-blue)]'
      }`}
    >
      <Clock size={16} className={`shrink-0 ${isLowTime ? 'animate-bounce text-amber-500' : ''}`} />
      <span>{formatTimeDisplay()} remaining</span>
    </div>
  );
}
