import { AppState } from '../types';

const STORAGE_KEY = 'aura_app_state_v1';

const INITIAL_STATE: AppState = {
  books: [
    { 
      id: 'mock-1', 
      title: 'Tao Te Ching', 
      author: 'Lao Tzu', 
      source: 'philosophy', 
      content: 'The Tao that can be told is not the eternal Tao. The name that can be named is not the eternal name. The nameless is the beginning of heaven and earth. The named is the mother of ten thousand things.' 
    }
  ],
  bookmarks: ['1'],
  highlights: [
    { bookId: '1', text: 'The happiness of your life depends upon the quality of your thoughts.', timestamp: Date.now() - 86400000 }
  ],
  bills: [
    { 
      id: 'b1', 
      name: 'Monthly Subscriptions', 
      date: Date.now(), 
      total: 45.00, 
      items: [
        { id: 'i1', name: 'Learning Platform', price: 25.00 },
        { id: 'i2', name: 'Cloud Storage', price: 20.00 }
      ] 
    }
  ],
  studySessions: [
    { id: 's1', startTime: Date.now() - 3600000 * 24, duration: 1800, subject: 'Stoicism' },
    { id: 's2', startTime: Date.now() - 3600000 * 48, duration: 3600, subject: 'React Patterns' }
  ],
  notes: [
    { id: 'n1', title: 'Life Vision', content: 'Focus on discipline and continuous learning.', isTodo: false, updatedAt: Date.now() },
    { id: 'n2', title: 'Buy "The Daily Stoic"', content: '', isTodo: true, completed: false, updatedAt: Date.now() }
  ],
  workoutSplits: [
    {
      id: 'w1',
      name: 'Push / Pull / Legs',
      days: [1, 2, 4, 5],
      bodyParts: [
        { 
          id: 'bp1', 
          name: 'Chest & Shoulders', 
          exercises: [{ id: 'ex1', name: 'Bench Press', sets: '4', reps: '10' }] 
        }
      ]
    }
  ],
};

export const storage = {
  get: (): AppState => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return INITIAL_STATE;
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse storage', e);
      return INITIAL_STATE;
    }
  },
  set: (state: AppState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },
  update: (updater: (prev: AppState) => AppState) => {
    const current = storage.get();
    const next = updater(current);
    storage.set(next);
    return next;
  }
};
