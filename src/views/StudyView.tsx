import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Trophy, History, Clock, Brain, Search, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, StudySession } from '../types';
import { cn } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

interface StudyViewProps {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
}

export default function StudyView({ state, updateState }: StudyViewProps) {
  const [isTracking, setIsTracking] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [subject, setSubject] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isTracking) {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking]);

  const startSession = () => {
    setIsTracking(true);
    setSeconds(0);
  };

  const stopSession = () => {
    if (seconds < 10) { // Don't save sessions shorter than 10s
      setIsTracking(false);
      setSeconds(0);
      return;
    }

    const newSession: StudySession = {
      id: Math.random().toString(36).substr(2, 9),
      startTime: Date.now() - (seconds * 1000),
      duration: seconds,
      subject: subject || 'General Study'
    };

    updateState(prev => ({
      ...prev,
      studySessions: [newSession, ...prev.studySessions]
    }));

    setIsTracking(false);
    setSeconds(0);
    setSubject('');
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Prepare chart data for the current month
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const chartData = days.map(day => {
    const daySessions = state.studySessions.filter(s => isSameDay(new Date(s.startTime), day));
    const totalMinutes = daySessions.reduce((acc, s) => acc + (s.duration / 60), 0);
    return {
      date: format(day, 'MMM d'),
      minutes: Math.round(totalMinutes),
    };
  });

  const totalMonthlyMinutes = chartData.reduce((acc, d) => acc + d.minutes, 0);

  return (
    <div className="space-y-8">
      {/* Timer Section */}
      <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Brain size={120} strokeWidth={1} />
        </div>
        
        <div className="relative z-10 space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Session Protocol</p>
              <h2 className="text-xl font-bold text-slate-900">Deep Work Timer</h2>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center">
              <Clock size={20} className={cn(isTracking ? "text-indigo-600 animate-pulse" : "text-slate-300")} />
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-1 flex-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Focus</p>
              <p className="text-xl font-bold text-slate-800 line-clamp-1">{subject || 'No Subject Defined'}</p>
            </div>
            <div className="relative flex flex-col items-center ml-4">
              <div className="w-24 h-24 rounded-full border-4 border-slate-50 flex items-center justify-center relative">
                <div className={cn(
                  "absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent transition-transform duration-1000",
                  isTracking ? "-rotate-45" : "rotate-0"
                )}></div>
                <span className="text-lg font-mono font-bold text-slate-900">
                  {formatTime(seconds).split(':').slice(1).join(':')}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {!isTracking && (
              <input
                type="text"
                placeholder="Enter study focus..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-medium"
              />
            )}
            
            <div className="flex gap-4">
              {!isTracking ? (
                <button
                  onClick={startSession}
                  className="flex-1 bg-indigo-600 text-white rounded-2xl py-4 flex items-center justify-center gap-2 font-bold shadow-lg shadow-indigo-100 transition-transform active:scale-95"
                >
                  <Play size={18} fill="currentColor" />
                  Initiate Session
                </button>
              ) : (
                <button
                  onClick={stopSession}
                  className="flex-1 bg-red-500 text-white rounded-2xl py-4 flex items-center justify-center gap-2 font-bold transition-transform active:scale-95 shadow-xl shadow-red-500/10"
                >
                  <Square size={16} fill="currentColor" />
                  Terminate & Save
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-2">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Monthly Yield</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {Math.floor(totalMonthlyMinutes / 60)}h
            </span>
            <span className="text-sm font-bold text-slate-400">
              {Math.round(totalMonthlyMinutes % 60)}m
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden mt-4">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((totalMonthlyMinutes / (40 * 60)) * 100, 100)}%` }}
              className="h-full bg-indigo-600" 
            />
          </div>
        </div>
        <div className="bg-indigo-600 p-6 rounded-[2rem] shadow-lg shadow-indigo-100 space-y-2 text-white">
          <p className="text-[10px] text-indigo-200 font-bold uppercase tracking-widest">Efficiency</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold tracking-tight">
              {state.studySessions.length}
            </span>
            <span className="text-[10px] font-bold text-indigo-200 mb-1 uppercase">Sessions</span>
          </div>
          <p className="text-[10px] text-indigo-100 font-medium">Top 5% Performance</p>
        </div>
      </div>

      {/* Visual Data Section */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-bold flex items-center gap-2 text-slate-900">
            <History size={16} className="text-indigo-600" />
            Performance Analytics
          </h3>
          <span className="text-[8px] bg-slate-50 px-2 py-1 rounded-md text-slate-500 uppercase font-bold tracking-widest">Current Cycle</span>
        </div>
        
        <div className="h-48 w-full -ml-8">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="minutes" 
                stroke="#4f46e5" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorMinutes)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Search Resources */}
      <div>
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Study Resources</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'Research Papers', site: 'Google Scholar' },
            { name: 'Encyclopedia', site: 'Wikipedia' },
            { name: 'Video Lectures', site: 'YouTube' },
            { name: 'Open Courses', site: 'Coursera' }
          ].map((res, i) => (
            <button key={i} className="flex items-center justify-between p-4 bg-white border border-neutral-100 rounded-2xl group active:bg-neutral-50 transition-colors">
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900">{res.name}</p>
                <p className="text-[10px] text-neutral-400">{res.site}</p>
              </div>
              <ChevronRight size={14} className="text-neutral-300 group-hover:text-neutral-900 transition-colors" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
