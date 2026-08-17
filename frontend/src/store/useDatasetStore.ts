import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DatasetSummary, ProfileData } from '../types';

interface DatasetState {
  activeDataset: DatasetSummary | null;
  profileData: ProfileData | null;
  setActiveDataset: (dataset: DatasetSummary | null) => void;
  setProfileData: (profile: ProfileData | null) => void;
  clearDataset: () => void;
}

export const useDatasetStore = create<DatasetState>()(
  persist(
    (set) => ({
      activeDataset: null,
      profileData: null,
      setActiveDataset: (dataset) => set({ activeDataset: dataset }),
      setProfileData: (profile) => set({ profileData: profile }),
      clearDataset: () => set({ activeDataset: null, profileData: null }),
    }),
    {
      name: 'dataset-storage', // localStorage'da tutulacak anahtar
    }
  )
);
