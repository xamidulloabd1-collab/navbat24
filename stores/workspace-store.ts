import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Workspace, Branch } from '@/types';

interface WorkspaceState {
  workspace: Workspace | null;
  branches: Branch[];
  activeBranchId: string | null;
  setWorkspace: (ws: Workspace | null) => void;
  setBranches: (branches: Branch[]) => void;
  setActiveBranch: (id: string) => void;
  clear: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      workspace: null,
      branches: [],
      activeBranchId: null,
      setWorkspace: (ws) => set({ workspace: ws }),
      setBranches: (branches) => set({ branches }),
      setActiveBranch: (id) => set({ activeBranchId: id }),
      clear: () => set({ workspace: null, branches: [], activeBranchId: null }),
    }),
    { name: 'navbat24-workspace' }
  )
);
