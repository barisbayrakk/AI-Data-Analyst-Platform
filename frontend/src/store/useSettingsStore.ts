import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  llmModel: string;
  theme: 'dark' | 'light';
  setLlmModel: (model: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      llmModel: 'qwen2.5:3b', // Varsayılan model
      theme: 'dark', // Varsayılan tema
      setLlmModel: (model) => set({ llmModel: model }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'ai-data-analyst-settings', // localStorage key
    }
  )
);
