import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Search, Edit3, Tag, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Note } from '../types';
import { cn } from '../lib/utils';

interface NotesViewProps {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
}

export default function NotesView({ state, updateState }: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState({ title: '', content: '', isTodo: false });

  const filteredNotes = state.notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  const addNote = () => {
    if (!newNote.title && !newNote.content) return;
    const note: Note = {
      id: Math.random().toString(36).substr(2, 9),
      title: newNote.title || 'Untitled',
      content: newNote.content,
      isTodo: newNote.isTodo,
      completed: false,
      updatedAt: Date.now()
    };
    updateState(prev => ({ ...prev, notes: [note, ...prev.notes] }));
    setIsAdding(false);
    setNewNote({ title: '', content: '', isTodo: false });
  };

  const toggleTodo = (id: string) => {
    updateState(prev => ({
      ...prev,
      notes: prev.notes.map(n => n.id === id ? { ...n, completed: !n.completed } : n)
    }));
  };

  const deleteNote = (id: string) => {
    updateState(prev => ({
      ...prev,
      notes: prev.notes.filter(n => n.id !== id)
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search thoughts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-2xl py-3 px-12 text-sm outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold placeholder:font-normal shadow-sm"
          />
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 active:scale-95 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Categories / Filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6">
        {['Focus Area', 'Active Tasks', 'Archive', 'Journal'].map((tag, i) => (
          <button key={i} className={cn(
            "flex-shrink-0 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors",
            i === 0 ? "bg-indigo-600 text-white shadow-md shadow-indigo-50" : "bg-white text-slate-400 border border-slate-100"
          )}>
            {tag}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredNotes.length === 0 ? (
          <div className="text-center py-20 opacity-30 select-none">
            <Edit3 size={48} className="mx-auto mb-4 text-slate-300" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Thought archive is empty</p>
          </div>
        ) : (
          filteredNotes.map((note, index) => (
            <motion.div
              layout
              key={note.id}
              className={cn(
                "group relative p-6 rounded-[2.5rem] border transition-all duration-300",
                note.completed 
                  ? "bg-slate-50 border-slate-100" 
                  : (index === 0 && !search)
                    ? "bg-indigo-600 border-indigo-700 shadow-xl shadow-indigo-100 text-white" 
                    : "bg-white border-slate-100 shadow-sm hover:shadow-md"
              )}
            >
              <div className="flex items-start gap-4">
                {note.isTodo && (
                  <button 
                    onClick={() => toggleTodo(note.id)}
                    className={cn(
                      "mt-1 transition-colors", 
                      note.completed 
                        ? "text-slate-300" 
                        : (index === 0 && !search) ? "text-white/60 hover:text-white" : "text-slate-200 hover:text-indigo-600"
                    )}
                  >
                    {note.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </button>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className={cn(
                      "text-lg font-bold tracking-tight truncate transition-all duration-300",
                      note.completed ? "text-slate-400 line-through" : (index === 0 && !search) ? "text-white" : "text-slate-900"
                    )}>
                      {note.title}
                    </h3>
                    <span className={cn(
                      "text-[8px] font-bold uppercase tracking-widest",
                      (index === 0 && !search && !note.completed) ? "text-white/50" : "text-slate-300"
                    )}>
                      {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className={cn(
                    "text-sm leading-relaxed whitespace-pre-wrap transition-all duration-300",
                    note.completed ? "text-slate-300" : (index === 0 && !search) ? "text-white/90" : "text-slate-600"
                  )}>
                    {note.content}
                  </p>
                  
                  <div className="mt-4 flex items-center justify-end">
                    <button 
                      onClick={() => deleteNote(note.id)}
                      className={cn(
                        "opacity-0 group-hover:opacity-100 p-2 transition-all",
                        (index === 0 && !search && !note.completed) ? "text-white/40 hover:text-white" : "text-slate-200 hover:text-red-500"
                      )}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Note Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white rounded-[3rem] w-full max-w-md p-8 flex flex-col gap-6 shadow-2xl"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-900">Capture Thought</h2>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Subject Header"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
                />
                <textarea
                  placeholder="Elaborate on your idea, to-do list, or journal entry..."
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] py-4 px-6 text-sm min-h-[180px] outline-none resize-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                />
                
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm">
                      <Tag size={16} className="text-indigo-600" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Enable Checkbox</span>
                  </div>
                  <button 
                    onClick={() => setNewNote({ ...newNote, isTodo: !newNote.isTodo })}
                    className={cn(
                      "w-12 h-6 rounded-full transition-all relative",
                      newNote.isTodo ? "bg-indigo-600" : "bg-slate-200"
                    )}
                  >
                    <motion.div 
                      animate={{ x: newNote.isTodo ? 24 : 4 }}
                      className="w-4 h-4 bg-white rounded-full absolute top-1"
                    />
                  </button>
                </div>

                <button 
                  onClick={addNote}
                  className="w-full bg-indigo-600 text-white rounded-2xl py-5 font-bold shadow-xl shadow-indigo-100 active:scale-95 transition-all uppercase tracking-widest text-xs"
                >
                  Commit to Memory
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
