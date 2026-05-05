export interface Book {
  id: string;
  title: string;
  author: string;
  cover?: string;
  source: 'google' | 'local' | 'philosophy';
  description?: string;
  content?: string; // For offline reading
}

export interface Highlight {
  bookId: string;
  text: string;
  reflection?: string;
  page?: number;
  timestamp: number;
}

export interface BillItem {
  id: string;
  name: string;
  price: number;
}

export interface Bill {
  id: string;
  name: string;
  items: BillItem[];
  date: number;
  total: number;
}

export interface StudySession {
  id: string;
  startTime: number;
  duration: number; // in seconds
  subject?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  isTodo: boolean;
  completed?: boolean;
  updatedAt: number;
}

export interface Exercise {
  id: string;
  name: string;
  sets: string;
  reps: string;
}

export interface BodyPart {
  id: string;
  name: string;
  exercises: Exercise[];
}

export interface WorkoutSplit {
  id: string;
  name: string;
  days: number[]; // 0-6 (Sun-Sat)
  bodyParts: BodyPart[];
}

export interface AppState {
  books: Book[];
  bookmarks: string[]; // bookIds
  highlights: Highlight[];
  bills: Bill[];
  studySessions: StudySession[];
  notes: Note[];
  workoutSplits: WorkoutSplit[];
}
