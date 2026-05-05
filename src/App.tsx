import React, { useState, useEffect } from 'react';
import { Book, Heart, Clock, FileText, Dumbbell, Search, Plus, Trophy, ChevronRight, X, Play, Square, Save, Bookmark, Edit2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { storage } from './utils/storage';
import { AppState, Book as BookType } from './types';
import { cn } from './lib/utils';

// Views
import ReadingView from './views/ReadingView';
import ExpenseView from './views/ExpenseView';
import StudyView from './views/StudyView';
import NotesView from './views/NotesView';
import WorkoutView from './views/WorkoutView';

type Tab = 'reading' | 'expense' | 'study' | 'notes' | 'workout';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('reading');
  const [state, setState] = useState<AppState>(storage.get());
  const [backendStatus, setBackendStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');

  useEffect(() => {
    storage.set(state);
  }, [state]);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) setBackendStatus('online');
        else setBackendStatus('offline');
      } catch (e) {
        setBackendStatus('offline');
      }
    };
    checkBackend();
  }, []);

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState(prev => updater(prev));
  };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'reading', label: 'Reading', icon: Book },
    { id: 'study', label: 'Study', icon: Clock },
    { id: 'workout', label: 'Workout', icon: Dumbbell },
    { id: 'expense', label: 'Expenses', icon: Trophy },
    { id: 'notes', label: 'Notes', icon: FileText },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'reading': return <ReadingView state={state} updateState={updateState} />;
      case 'expense': return <ExpenseView state={state} updateState={updateState} />;
      case 'study': return <StudyView state={state} updateState={updateState} />;
      case 'notes': return <NotesView state={state} updateState={updateState} />;
      case 'workout': return <WorkoutView state={state} updateState={updateState} />;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background overflow-hidden shadow-2xl relative border-x border-slate-100">
      <header className="px-6 pt-12 pb-4 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            {activeTab === 'reading' ? 'R' : activeTab === 'study' ? 'S' : activeTab === 'workout' ? 'W' : activeTab === 'expense' ? 'E' : 'N'}
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Nexus <span className="text-indigo-600 font-medium capitalize">{activeTab}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right hidden sm:block">
            <p className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: 'long' })}</p>
            <p className={cn(
              "text-[7px] font-bold uppercase tracking-tight",
              backendStatus === 'online' ? "text-indigo-500" : backendStatus === 'connecting' ? "text-slate-300" : "text-red-400"
            )}>
              {backendStatus === 'online' ? "System Sync Active" : backendStatus === 'connecting' ? "Syncing..." : "Offline Mode"}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-white shadow-sm flex items-center justify-center overflow-hidden">
            <div className="w-full h-full bg-indigo-50/50 flex items-center justify-center">
               <div className={cn(
                 "w-2 h-2 rounded-full",
                 backendStatus === 'online' ? "bg-indigo-500 animate-pulse" : backendStatus === 'connecting' ? "bg-slate-300 animate-pulse" : "bg-red-400"
               )} />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="px-6 py-6"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/90 backdrop-blur-md border-t border-slate-100 px-4 py-2 safe-bottom z-30">
        <div className="flex justify-between items-center">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 min-w-16",
                  isActive ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
                )}
              >
                <div className={cn(
                  "p-2 rounded-xl transition-all duration-300",
                  isActive ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-transparent"
                )}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={cn(
                  "text-[8px] mt-1 font-bold tracking-widest uppercase",
                  isActive ? "opacity-100" : "opacity-0"
                )}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
