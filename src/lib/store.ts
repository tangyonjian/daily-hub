import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, startOfWeek, endOfWeek, startOfDay, endOfDay, eachHourOfInterval, setHours, setMinutes } from 'date-fns';

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date: string;
  time?: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  endTime?: string;
  category: 'work' | 'personal' | 'important' | 'other';
  color?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  updatedAt: string;
}

export type ViewType = 'day' | 'week' | 'month';
export type ItemType = 'event' | 'todo' | 'note';

// 日历分类
export interface Calendar {
  id: string;
  name: string;
  color: string; // 日历颜色，如 '#3b82f6'
  showEvents: boolean;
  showTodos: boolean;
  showNotes: boolean;
}

export interface CalendarItem {
  id: string;
  type: ItemType;
  title: string;
  date: string;
  time?: string;
  // Event specific
  description?: string;
  category?: 'work' | 'personal' | 'important' | 'other';
  // Todo specific
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  // Note specific
  content?: string;
}

interface AppState {
  // View
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  
  // Sidebar
  sidebarVisible: boolean;
  toggleSidebar: () => void;
  
  // Calendar Navigation
  currentDate: Date;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  goToNext: () => void;
  goToPrev: () => void;
  goToToday: () => void;
  
  // Todos
  todos: Todo[];
  addTodo: (todo: Omit<Todo, 'id' | 'createdAt'>) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  
  // Events
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  deleteEvent: (id: string) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  
  // Notes
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  
  // Sync
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
  lastSyncTime: string | null;
  triggerSync: () => void;
  
  // Quick Add Modal
  isQuickAddOpen: boolean;
  quickAddDate: string | null;
  quickAddTime: string | null;
  openQuickAdd: (date: string, time?: string) => void;
  closeQuickAdd: () => void;
  
  // Filter visibility for calendar view
  showEvents: boolean;
  showTodos: boolean;
  showNotes: boolean;
  toggleShowEvents: () => void;
  toggleShowTodos: () => void;
  toggleShowNotes: () => void;
  
  // Calendar list
  calendars: Calendar[];
  addCalendar: (name: string, color?: string) => void;
  deleteCalendar: (id: string) => void;
  updateCalendar: (id: string, updates: Partial<Calendar>) => void;
  toggleCalendarEvents: (id: string) => void;
  toggleCalendarTodos: (id: string) => void;
  toggleCalendarNotes: (id: string) => void;
  
  // All items combined for calendar view
  getCalendarItems: (startDate: Date, endDate: Date) => CalendarItem[];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // View
      currentView: 'month',
      setCurrentView: (view) => set({ currentView: view }),
      
      // Sidebar
      sidebarVisible: true,
      toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),
      
      // Calendar Navigation
      currentDate: new Date(),
      selectedDate: new Date(),
      setSelectedDate: (date) => set({ selectedDate: date, currentDate: date }),
      goToNext: () => {
        const { currentView, currentDate } = get();
        switch (currentView) {
          case 'month': set({ currentDate: addMonths(currentDate, 1) }); break;
          case 'week': set({ currentDate: addWeeks(currentDate, 1) }); break;
          case 'day': set({ currentDate: addDays(currentDate, 1) }); break;
        }
      },
      goToPrev: () => {
        const { currentView, currentDate } = get();
        switch (currentView) {
          case 'month': set({ currentDate: subMonths(currentDate, 1) }); break;
          case 'week': set({ currentDate: subWeeks(currentDate, 1) }); break;
          case 'day': set({ currentDate: subDays(currentDate, 1) }); break;
        }
      },
      goToToday: () => set({ currentDate: new Date(), selectedDate: new Date() }),
      
      // Todos
      todos: [
        { id: '1', title: '完成产品需求文档', completed: false, priority: 'high', date: format(new Date(), 'yyyy-MM-dd'), time: '10:00', createdAt: new Date().toISOString() },
        { id: '2', title: '团队周会', completed: false, priority: 'medium', date: format(new Date(), 'yyyy-MM-dd'), time: '14:00', createdAt: new Date().toISOString() },
        { id: '3', title: '查看邮件', completed: true, priority: 'low', date: format(new Date(), 'yyyy-MM-dd'), time: '09:00', createdAt: new Date().toISOString() },
      ],
      addTodo: (todo) => set((state) => ({
        todos: [...state.todos, { ...todo, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]
      })),
      toggleTodo: (id) => set((state) => ({
        todos: state.todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      })),
      deleteTodo: (id) => set((state) => ({ todos: state.todos.filter(t => t.id !== id) })),
      updateTodo: (id, updates) => set((state) => ({
        todos: state.todos.map(t => t.id === id ? { ...t, ...updates } : t)
      })),
      
      // Events
      events: [
        { id: '1', title: '产品评审会', description: '讨论新功能方案', date: format(new Date(), 'yyyy-MM-dd'), time: '10:00', endTime: '11:30', category: 'work' },
        { id: '2', title: '午餐约会', date: format(new Date(), 'yyyy-MM-dd'), time: '12:30', category: 'personal' },
        { id: '3', title: '健身', date: format(new Date(), 'yyyy-MM-dd'), time: '18:00', category: 'personal' },
      ],
      addEvent: (event) => set((state) => ({
        events: [...state.events, { ...event, id: crypto.randomUUID() }]
      })),
      deleteEvent: (id) => set((state) => ({ events: state.events.filter(e => e.id !== id) })),
      updateEvent: (id, updates) => set((state) => ({
        events: state.events.map(e => e.id === id ? { ...e, ...updates } : e)
      })),
      
      // Notes
      notes: [
        { id: '1', title: '产品灵感', content: '# 产品想法\n\n## 核心价值\n- 一站式时间管理\n- Markdown本地存储\n- 云盘同步\n\n## 竞品分析\n待补充...', date: format(new Date(), 'yyyy-MM-dd'), updatedAt: new Date().toISOString() },
        { id: '2', title: '会议纪要', content: '## 会议要点\n\n1. 确定产品方向\n2. 分配开发任务\n3. 下周评审原型', date: format(new Date(), 'yyyy-MM-dd'), updatedAt: new Date().toISOString() },
      ],
      addNote: (note) => set((state) => ({
        notes: [...state.notes, { ...note, id: crypto.randomUUID(), updatedAt: new Date().toISOString() }]
      })),
      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n)
      })),
      deleteNote: (id) => set((state) => ({ notes: state.notes.filter(n => n.id !== id) })),
      
      // Sync
      syncStatus: 'idle',
      lastSyncTime: null,
      triggerSync: () => {
        set({ syncStatus: 'syncing' });
        setTimeout(() => {
          set({ syncStatus: 'success', lastSyncTime: new Date().toISOString() });
          setTimeout(() => set({ syncStatus: 'idle' }), 2000);
        }, 1500);
      },
      
      // Quick Add
      isQuickAddOpen: false,
      quickAddDate: null,
      quickAddTime: null,
      openQuickAdd: (date, time) => set({ isQuickAddOpen: true, quickAddDate: date, quickAddTime: time || null }),
      closeQuickAdd: () => set({ isQuickAddOpen: false, quickAddDate: null, quickAddTime: null }),
      
      // Filter visibility
      showEvents: true,
      showTodos: true,
      showNotes: true,
      toggleShowEvents: () => set((state) => ({ showEvents: !state.showEvents })),
      toggleShowTodos: () => set((state) => ({ showTodos: !state.showTodos })),
      toggleShowNotes: () => set((state) => ({ showNotes: !state.showNotes })),
      
  // Calendar list
  calendars: [
    { id: 'default', name: '我的日历', color: '#3b82f6', showEvents: true, showTodos: true, showNotes: true },
  ],
  addCalendar: (name, color) => set((state) => ({
    calendars: [...state.calendars, {
      id: crypto.randomUUID(),
      name,
      color: color || '#6b7280',
      showEvents: true,
      showTodos: true,
      showNotes: true,
    }]
  })),
      deleteCalendar: (id) => set((state) => ({
        calendars: state.calendars.filter(c => c.id !== id)
      })),
      updateCalendar: (id, updates) => set((state) => ({
        calendars: state.calendars.map(c => c.id === id ? { ...c, ...updates } : c)
      })),
      toggleCalendarEvents: (id) => set((state) => ({
        calendars: state.calendars.map(c => c.id === id ? { ...c, showEvents: !c.showEvents } : c)
      })),
      toggleCalendarTodos: (id) => set((state) => ({
        calendars: state.calendars.map(c => c.id === id ? { ...c, showTodos: !c.showTodos } : c)
      })),
      toggleCalendarNotes: (id) => set((state) => ({
        calendars: state.calendars.map(c => c.id === id ? { ...c, showNotes: !c.showNotes } : c)
      })),
      
      // Get combined calendar items
      getCalendarItems: (startDate: Date, endDate: Date) => {
        const state = get();
        const items: CalendarItem[] = [];
        const startStr = format(startDate, 'yyyy-MM-dd');
        const endStr = format(endDate, 'yyyy-MM-dd');
        
        // Add events (if visible)
        if (state.showEvents) {
          state.events
            .filter(e => e.date >= startStr && e.date <= endStr)
            .forEach(e => items.push({
              id: e.id,
              type: 'event',
              title: e.title,
              date: e.date,
              time: e.time,
              description: e.description,
              category: e.category,
            }));
        }
        
        // Add todos (if visible)
        if (state.showTodos) {
          state.todos
            .filter(t => t.date >= startStr && t.date <= endStr)
            .forEach(t => items.push({
              id: t.id,
              type: 'todo',
              title: t.title,
              date: t.date,
              time: t.time,
              completed: t.completed,
              priority: t.priority,
            }));
        }
        
        // Add notes (if visible)
        if (state.showNotes) {
          state.notes
            .filter(n => n.date >= startStr && n.date <= endStr)
            .forEach(n => items.push({
              id: n.id,
              type: 'note',
              title: n.title,
              date: n.date,
            }));
        }
        
        return items.sort((a, b) => {
          const timeA = a.time || '00:00';
          const timeB = b.time || '00:00';
          return timeA.localeCompare(timeB);
        });
      },
    }),
    {
      name: 'daily-hub-storage',
    }
  )
);
