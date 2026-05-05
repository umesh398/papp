import React, { useState } from 'react';
import { Search, Book as BookIcon, Bookmark, Plus, X, Highlighter, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Book } from '../types';
import { cn } from '../lib/utils';

interface ReadingViewProps {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
}

const PHILOSOPHY_BOOKS: Book[] = [
  { id: '1', title: 'Meditations', author: 'Marcus Aurelius', source: 'philosophy', description: 'Stoic philosophy at its finest.', content: 'The happiness of your life depends upon the quality of your thoughts. Therefore, guard them accordingly, and take care that you entertain no notions unsuitable to virtue and reasonable nature.' },
  { id: '2', title: 'The Prince', author: 'Niccolò Machiavelli', source: 'philosophy', description: 'A political treatise.', content: 'It is much safer to be feared than loved, if one of the two has to be lacking.' },
  { id: '3', title: 'Letters from a Stoic', author: 'Seneca', source: 'philosophy', description: 'Wisdom from Lucius Annaeus Seneca.', content: 'It is a rough road that leads to the heights of greatness.' },
];

export default function ReadingView({ state, updateState }: ReadingViewProps) {
  const [search, setSearch] = useState('');
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [selectedText, setSelectedText] = useState('');

  const filteredBooks = [...PHILOSOPHY_BOOKS, ...state.books].filter(b => 
    b.title.toLowerCase().includes(search.toLowerCase()) || 
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  const toggleBookmark = (bookId: string) => {
    updateState(prev => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(bookId) 
        ? prev.bookmarks.filter(id => id !== bookId)
        : [...prev.bookmarks, bookId]
    }));
  };

  const addHighlight = (bookId: string, text: string) => {
    if (!text) return;
    updateState(prev => ({
      ...prev,
      highlights: [...prev.highlights, { bookId, text, timestamp: Date.now() }]
    }));
    setSelectedText('');
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search philosophy, articles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border border-slate-100 rounded-2xl py-3 px-12 text-sm focus:ring-2 focus:ring-indigo-600 transition-all outline-none shadow-sm"
        />
      </div>

      {/* Featured/Recommended */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recommended Reads</h2>
          <span className="text-[8px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md font-bold">NEW RELEASES</span>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar">
          {PHILOSOPHY_BOOKS.map(book => (
            <motion.div
              key={book.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setReadingBook(book)}
              className="flex-shrink-0 w-40 bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm flex flex-col justify-between aspect-[3/4] group"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="p-2 bg-slate-50 rounded-xl">
                    <BookIcon size={18} className="text-indigo-600" />
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(book.id); }}
                    className={cn(state.bookmarks.includes(book.id) ? "text-indigo-600" : "text-slate-200 group-hover:text-slate-400 transition-colors")}
                  >
                    <Bookmark size={16} fill={state.bookmarks.includes(book.id) ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="pt-2">
                  <h3 className="font-bold text-slate-900 leading-tight text-sm line-clamp-2">{book.title}</h3>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">{book.author}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full w-1/3 rounded-full" />
                </div>
                <div className="text-[8px] font-bold text-slate-300 uppercase tracking-widest text-right">34% Read</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Library */}
      <div>
        <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Your Library</h2>
        {filteredBooks.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
            <p className="text-xs font-semibold text-slate-400">No records found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBooks.map(book => (
              <div key={book.id} className="flex items-center gap-4 p-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-100 hover:shadow-md transition-all group cursor-pointer" onClick={() => setReadingBook(book)}>
                <div className="w-10 h-14 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 overflow-hidden shadow-inner">
                  {book.cover ? <img src={book.cover} alt={book.title} className="w-full h-full object-cover" /> : <BookIcon size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">{book.title}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{book.author}</p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleBookmark(book.id); }}
                  className={cn("p-2 transition-colors", state.bookmarks.includes(book.id) ? "text-indigo-600" : "text-slate-200 opacity-0 group-hover:opacity-100")}
                >
                  <Bookmark size={18} fill={state.bookmarks.includes(book.id) ? "currentColor" : "none"} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reader Overlay */}
      <AnimatePresence>
        {readingBook && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 bg-white flex flex-col p-6 max-w-md mx-auto"
          >
            <header className="flex justify-between items-center mb-8">
              <button onClick={() => setReadingBook(null)} className="p-2 hover:bg-neutral-100 rounded-full">
                <X size={24} />
              </button>
              <div className="text-center">
                <h2 className="text-sm font-bold truncate max-w-[200px]">{readingBook.title}</h2>
                <p className="text-[10px] text-neutral-400 uppercase">{readingBook.author}</p>
              </div>
              <button 
                onClick={() => toggleBookmark(readingBook.id)}
                className={cn("p-2 rounded-full", state.bookmarks.includes(readingBook.id) ? "bg-emerald-50 text-emerald-500" : "hover:bg-neutral-100")}
              >
                <Bookmark size={20} fill={state.bookmarks.includes(readingBook.id) ? "currentColor" : "none"} />
              </button>
            </header>

            <article className="flex-1 overflow-y-auto prose prose-neutral max-w-none text-neutral-800 leading-relaxed font-serif">
              <div 
                className="select-text whitespace-pre-wrap text-lg p-4 bg-amber-50/30 rounded-2xl"
                onMouseUp={() => {
                  const selection = window.getSelection();
                  if (selection && selection.toString()) {
                    setSelectedText(selection.toString());
                  }
                }}
              >
                {readingBook.content || 'No content available for this book yet.'}
              </div>
              
              {state.highlights.filter(h => h.bookId === readingBook.id).length > 0 && (
                <div className="mt-12 space-y-4">
                  <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest pt-8 border-t">Your Reflections</h3>
                  {state.highlights.filter(h => h.bookId === readingBook.id).map((h, i) => (
                    <div key={i} className="p-4 bg-emerald-50 rounded-2xl border-l-4 border-emerald-500 italic text-sm">
                      "{h.text}"
                    </div>
                  ))}
                </div>
              )}
            </article>

            {selectedText && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="fixed bottom-12 left-1/2 -translate-x-1/2 flex gap-2 bg-neutral-900 text-white p-2 rounded-2xl shadow-2xl z-50 border border-white/10"
              >
                <button 
                  onClick={() => addHighlight(readingBook.id, selectedText)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-xl transition-colors"
                >
                  <Highlighter size={16} />
                  <span className="text-xs font-semibold">Highlight</span>
                </button>
                <div className="w-px bg-white/10 self-stretch" />
                <button 
                  onClick={() => setSelectedText('')}
                  className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X size={16} />
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
