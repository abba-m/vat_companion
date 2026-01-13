import { create } from "zustand";
import type { AccountSummary } from "../services/api";

interface AppState {
  accountSummary: AccountSummary | null;
  setAccountSummary: (summary: AccountSummary) => void;
}

export const useStore = create<AppState>((set) => ({
  accountSummary: null,
  setAccountSummary: (summary) => set({ accountSummary: summary }),
}));
