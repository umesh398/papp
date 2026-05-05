import React, { useState } from 'react';
import { Plus, Trash2, Dumbbell, ChevronRight, Layout, Calendar, ListChecks, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, WorkoutSplit, BodyPart, Exercise } from '../types';
import { cn } from '../lib/utils';

interface WorkoutViewProps {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
}

export default function WorkoutView({ state, updateState }: WorkoutViewProps) {
  const [isAddingSplit, setIsAddingSplit] = useState(false);
  const [selectedSplit, setSelectedSplit] = useState<WorkoutSplit | null>(null);
  const [newSplitName, setNewSplitName] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date().getDay();
  const tomorrow = (today + 1) % 7;

  const todaySplit = state.workoutSplits.find(s => s.days.includes(today));
  const tomorrowSplit = state.workoutSplits.find(s => s.days.includes(tomorrow));

  const addSplit = () => {
    if (!newSplitName || selectedDays.length === 0) return;
    const split: WorkoutSplit = {
      id: Math.random().toString(36).substr(2, 9),
      name: newSplitName,
      days: selectedDays,
      bodyParts: []
    };
    updateState(prev => ({ ...prev, workoutSplits: [...prev.workoutSplits, split] }));
    setIsAddingSplit(false);
    setNewSplitName('');
    setSelectedDays([]);
  };

  const deleteSplit = (id: string) => {
    updateState(prev => ({
      ...prev,
      workoutSplits: prev.workoutSplits.filter(s => s.id !== id)
    }));
  };

  const addBodyPart = (splitId: string) => {
    const partName = prompt('Body part name (e.g., Chest, Back)?');
    if (!partName) return;
    const newPart: BodyPart = {
      id: Math.random().toString(36).substr(2, 9),
      name: partName,
      exercises: []
    };
    updateState(prev => ({
      ...prev,
      workoutSplits: prev.workoutSplits.map(s => 
        s.id === splitId ? { ...s, bodyParts: [...s.bodyParts, newPart] } : s
      )
    }));
  };

  const addExercise = (splitId: string, partId: string) => {
    const name = prompt('Exercise name?');
    if (!name) return;
    const ex: Exercise = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      sets: '3',
      reps: '12'
    };
    updateState(prev => ({
      ...prev,
      workoutSplits: prev.workoutSplits.map(s => 
        s.id === splitId ? {
          ...s,
          bodyParts: s.bodyParts.map(p => 
            p.id === partId ? { ...p, exercises: [...p.exercises, ex] } : p
          )
        } : s
      )
    }));
  };

  if (selectedSplit) {
    return (
      <div className="space-y-6">
        <button onClick={() => setSelectedSplit(null)} className="flex items-center gap-2 text-neutral-400 font-bold text-[10px] uppercase tracking-widest mb-4">
          <ArrowLeft size={14} /> Back to Planner
        </button>
        
        <div className="bg-neutral-900 rounded-[2.5rem] p-8 text-white relative shadow-2xl">
          <h2 className="text-2xl font-bold tracking-tight mb-2">{selectedSplit.name}</h2>
          <div className="flex gap-2">
            {selectedSplit.days.map(d => (
              <span key={d} className="px-2 py-1 bg-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                {daysOfWeek[d]}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {selectedSplit.bodyParts.map(part => (
            <div key={part.id} className="bg-white border border-neutral-100 rounded-[2rem] p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Layout size={18} className="text-emerald-500" />
                  {part.name}
                </h3>
                <button 
                  onClick={() => addExercise(selectedSplit.id, part.id)}
                  className="w-10 h-10 bg-neutral-50 rounded-2xl flex items-center justify-center text-neutral-900 hover:bg-neutral-100"
                >
                  <Plus size={18} />
                </button>
              </div>
              <div className="space-y-3">
                {part.exercises.map(ex => (
                  <div key={ex.id} className="flex justify-between items-center p-4 bg-neutral-50 rounded-2xl hover:bg-neutral-100 transition-colors">
                    <span className="text-sm font-semibold">{ex.name}</span>
                    <span className="text-[10px] font-mono bg-white px-3 py-1 rounded-full border border-neutral-200">
                      {ex.sets} × {ex.reps}
                    </span>
                  </div>
                ))}
                {part.exercises.length === 0 && (
                  <p className="text-[10px] text-neutral-400 text-center py-4">No exercises added yet.</p>
                )}
              </div>
            </div>
          ))}
          <button 
            onClick={() => addBodyPart(selectedSplit.id)}
            className="w-full border-2 border-dashed border-neutral-100 rounded-3xl py-6 text-neutral-400 text-sm font-bold flex items-center justify-center gap-2 active:bg-neutral-50"
          >
            <Plus size={18} /> Add Body Part
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dynamic Summary Section */}
      <div className="space-y-4">
        <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Calendar size={120} strokeWidth={1} />
          </div>
          <div className="relative z-10 space-y-4">
            <div>
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Current Protocol — {daysOfWeek[today]}</p>
              <h2 className="text-2xl font-bold tracking-tight">
                {todaySplit ? todaySplit.name : "System Recovery"}
              </h2>
            </div>
            {todaySplit && (
               <div className="flex flex-wrap gap-2 pt-2">
                {todaySplit.bodyParts.map(p => (
                  <span key={p.id} className="text-[8px] bg-white/10 px-3 py-1 rounded-md text-white font-bold uppercase tracking-wider border border-white/5">{p.name}</span>
                ))}
              </div>
            )}
            {!todaySplit && <p className="text-xs text-slate-400">Rest day. Hydrate and meditate.</p>}
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm flex justify-between items-center group active:scale-[0.98] transition-transform cursor-pointer">
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
               <ListChecks size={20} className="text-indigo-600" />
             </div>
             <div>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tomorrow's Focus</p>
               <h3 className="font-bold text-slate-900 text-sm">{tomorrowSplit ? tomorrowSplit.name : "Active Rest"}</h3>
             </div>
          </div>
          <ChevronRight size={18} className="text-slate-200 group-hover:text-indigo-600 transition-colors" />
        </div>
      </div>

      {/* Splits Planner */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Training Ecosystem</h3>
          <button onClick={() => setIsAddingSplit(true)} className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">Schedule New</button>
        </div>

        {state.workoutSplits.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
             <Dumbbell size={32} className="mx-auto mb-4 text-slate-200" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No active splits found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {state.workoutSplits.map(split => (
              <div 
                key={split.id} 
                onClick={() => setSelectedSplit(split)}
                className="bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-2">
                    <h4 className="text-lg font-bold text-slate-900">{split.name}</h4>
                    <div className="flex gap-1.5 flex-wrap">
                      {split.days.map(d => (
                        <span key={d} className={cn(
                          "text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md", 
                          d === today ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" : "bg-slate-50 text-slate-400"
                        )}>
                          {daysOfWeek[d]}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteSplit(split.id); }} className="p-2 text-slate-200 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="flex -space-x-1.5">
                    {split.bodyParts.map((p, i) => (
                      <div key={p.id} className={cn(
                        "w-7 h-7 rounded-lg border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm ring-1 ring-slate-100", 
                        ["bg-slate-800", "bg-indigo-500", "bg-slate-400", "bg-indigo-300"][i % 4]
                      )}>
                        {p.name[0]}
                      </div>
                    ))}
                    {split.bodyParts.length === 0 && <span className="text-[10px] font-bold text-slate-300 uppercase italic">Empty split</span>}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                    Manage Logic <ChevronRight size={12} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddingSplit && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white rounded-[3rem] w-full max-w-md p-8 flex flex-col gap-6"
            >
               <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Plan Your Routine</h2>
                <button onClick={() => setIsAddingSplit(false)} className="p-2 bg-neutral-100 rounded-full">
                  <Plus className="rotate-45" size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-neutral-400 uppercase ml-2 tracking-widest">Split Name</p>
                  <input
                    type="text"
                    placeholder="e.g. Upper Body PUSH"
                    value={newSplitName}
                    onChange={(e) => setNewSplitName(e.target.value)}
                    className="w-full bg-neutral-100 rounded-2xl py-4 px-6 text-sm outline-none font-bold"
                  />
                </div>

                <div className="space-y-3">
                   <p className="text-[10px] font-bold text-neutral-400 uppercase ml-2 tracking-widest">Training Days</p>
                   <div className="flex justify-between gap-1">
                    {daysOfWeek.map((day, idx) => (
                      <button
                        key={day}
                        onClick={() => setSelectedDays(prev => prev.includes(idx) ? prev.filter(d => d !== idx) : [...prev, idx])}
                        className={cn(
                          "w-10 h-14 rounded-2xl text-[10px] font-bold uppercase tracking-tighter transition-all flex flex-col items-center justify-center gap-1",
                          selectedDays.includes(idx) ? "bg-neutral-900 text-white shadow-lg" : "bg-neutral-50 text-neutral-400 border border-neutral-100"
                        )}
                      >
                        {day[0]}
                        {selectedDays.includes(idx) && <div className="w-1 h-1 bg-emerald-400 rounded-full" />}
                      </button>
                    ))}
                   </div>
                </div>

                <button 
                  onClick={addSplit}
                  className="w-full bg-neutral-900 text-white rounded-2xl py-5 font-bold shadow-xl active:scale-95 transition-transform mt-4"
                >
                  Create Split
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
