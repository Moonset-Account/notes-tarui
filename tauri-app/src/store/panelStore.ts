import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PanelSizes } from '@/types';

interface PanelState {
  sizes: PanelSizes;
  setSizes: (sizes: Partial<PanelSizes>) => void;
}

const DEFAULT_SIZES: PanelSizes = {
  folder: 240,
  list: 300,
  editor: 0,
};

export const usePanelStore = create<PanelState>()(
  persist(
    (set) => ({
      sizes: DEFAULT_SIZES,
      setSizes: (newSizes) =>
        set((state) => ({
          sizes: { ...state.sizes, ...newSizes },
        })),
    }),
    {
      name: 'panel-storage',
    }
  )
);
