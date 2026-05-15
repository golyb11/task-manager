import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import type { Language, SortBy, Task } from '../types';
import { generateId } from '../utils/uuid';

interface AppState {
  tasks: Task[];
  language: Language;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  toggleLanguage: () => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => Task;
  updateTaskStatus: (id: string, status: Task['status']) => void;
  deleteTask: (id: string) => void;
  getSortedTasks: (sortBy: SortBy) => Task[];
  getTaskById: (id: string) => Task | undefined;
}

const STATUS_ORDER: Record<Task['status'], number> = {
  'In Progress': 0,
  New: 1,
  Completed: 2,
  Cancelled: 3,
};

const safeStorage: StateStorage = {
  getItem: async (name) => {
    try {
      const value = await AsyncStorage.getItem(name);
      return value ?? null;
    } catch (error) {
      console.warn('[useAppStore] Failed to read persisted state:', error);
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch (error) {
      console.warn('[useAppStore] Failed to write persisted state:', error);
    }
  },
  removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch (error) {
      console.warn('[useAppStore] Failed to remove persisted state:', error);
    }
  },
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      tasks: [],
      language: 'en',
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'en' ? 'ru' : 'en' })),
      addTask: (taskInput) => {
        const newTask: Task = {
          ...taskInput,
          id: generateId(),
          status: 'New',
          createdAt: Date.now(),
        };
        set((state) => ({ tasks: [newTask, ...state.tasks] }));
        return newTask;
      },
      updateTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === id ? { ...task, status } : task)),
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
      getSortedTasks: (sortBy) => {
        const { tasks } = get();
        const copy = [...tasks];
        if (sortBy === 'dateAdded') {
          copy.sort((a, b) => b.createdAt - a.createdAt);
        } else {
          copy.sort((a, b) => {
            const diff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
            if (diff !== 0) return diff;
            return b.createdAt - a.createdAt;
          });
        }
        return copy;
      },
      getTaskById: (id) => get().tasks.find((task) => task.id === id),
    }),
    {
      name: 'task-manager-store',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        language: state.language,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn('[useAppStore] Rehydration error:', error);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
