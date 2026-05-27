import { create } from "zustand";
import { AppData, ParsedData, ComputedStats, VideoEnrichment } from "@/lib/types";

type Status = "idle" | "uploading" | "processing" | "enriching" | "done" | "error";

interface DataStore {
  status: Status;
  error: string | null;
  data: AppData | null;
  apiKey: string;
  progress: string;

  setApiKey: (key: string) => void;
  setStatus: (s: Status) => void;
  setError: (e: string | null) => void;
  setProgress: (p: string) => void;
  setData: (parsed: ParsedData, stats: ComputedStats) => void;
  addEnrichments: (enrichments: Record<string, VideoEnrichment>) => void;
  reset: () => void;
}

export const useDataStore = create<DataStore>((set, get) => ({
  status: "idle",
  error: null,
  data: null,
  apiKey: "",
  progress: "",

  setApiKey: (key) => set({ apiKey: key }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error, status: "error" }),
  setProgress: (progress) => set({ progress }),

  setData: (parsed, stats) =>
    set({
      data: { parsed, stats, enrichments: {} },
      status: "done",
      progress: "",
    }),

  addEnrichments: (enrichments) => {
    const prev = get().data;
    if (!prev) return;
    set({
      data: {
        ...prev,
        enrichments: { ...prev.enrichments, ...enrichments },
      },
      status: "done",
    });
  },

  reset: () => set({ status: "idle", error: null, data: null, progress: "" }),
}));
