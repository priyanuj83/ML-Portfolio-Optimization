import { create } from "zustand";
import { OptimizeResponse } from "./types";

interface ResultsStore {
  results: OptimizeResponse | null;
  isLoading: boolean;
  loadingStep: number;
  setResults: (data: OptimizeResponse) => void;
  setLoading: (loading: boolean) => void;
  setLoadingStep: (step: number) => void;
  clear: () => void;
}

export const useResultsStore = create<ResultsStore>((set) => ({
  results: null,
  isLoading: false,
  loadingStep: 0,
  setResults: (data) => set({ results: data, isLoading: false, loadingStep: 0 }),
  setLoading: (loading) => set({ isLoading: loading }),
  setLoadingStep: (step) => set({ loadingStep: step }),
  clear: () => set({ results: null, isLoading: false, loadingStep: 0 }),
}));
