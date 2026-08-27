import { create } from 'zustand';

interface ScratchpadState {
  isOpen: boolean;
  content: string;
  noteDate: string; // ISO date string YYYY-MM-DD
  isSaving: boolean;
  lastSavedAt: Date | null;
  selectedText: string;
  isPromoteModalOpen: boolean;
  
  // Actions
  setIsOpen: (isOpen: boolean) => void;
  toggleOpen: () => void;
  setContent: (content: string) => void;
  setNoteDate: (date: string) => void;
  setIsSaving: (isSaving: boolean) => void;
  setLastSavedAt: (date: Date | null) => void;
  setSelectedText: (text: string) => void;
  setIsPromoteModalOpen: (isOpen: boolean) => void;
}

export const useScratchpadStore = create<ScratchpadState>((set) => ({
  isOpen: false,
  content: '',
  noteDate: new Date().toISOString().split('T')[0],
  isSaving: false,
  lastSavedAt: null,
  selectedText: '',
  isPromoteModalOpen: false,

  setIsOpen: (isOpen) => set({ isOpen }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setContent: (content) => set({ content }),
  setNoteDate: (noteDate) => set({ noteDate }),
  setIsSaving: (isSaving) => set({ isSaving }),
  setLastSavedAt: (lastSavedAt) => set({ lastSavedAt }),
  setSelectedText: (selectedText) => set({ selectedText }),
  setIsPromoteModalOpen: (isPromoteModalOpen) => set({ isPromoteModalOpen }),
}));
