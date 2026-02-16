"use client";
import { createContext, useContext, useMemo, useState } from "react";

type SadaqaState = {
  selectedQuartier: string | null;
  activeDocument: { id: string; name: string } | null;
  isStreaming: boolean;
  setQuartier: (q: string | null) => void;
  setActiveDocument: (doc: { id: string; name: string } | null) => void;
  setStreaming: (v: boolean) => void;
};

const SadaqaContext = createContext<SadaqaState | null>(null);

export function SadaqaProvider({ children }: { children: React.ReactNode }) {
  const [selectedQuartier, setSelectedQuartier] = useState<string | null>(null);
  const [activeDocument, setActiveDoc] = useState<{ id: string; name: string } | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const value = useMemo<SadaqaState>(
    () => ({
      selectedQuartier,
      activeDocument,
      isStreaming,
      setQuartier: setSelectedQuartier,
      setActiveDocument: setActiveDoc,
      setStreaming: setIsStreaming,
    }),
    [selectedQuartier, activeDocument, isStreaming]
  );

  return <SadaqaContext.Provider value={value}>{children}</SadaqaContext.Provider>;
}

export function useSadaqa() {
  const ctx = useContext(SadaqaContext);
  if (!ctx) throw new Error("SadaqaProvider requis");
  return ctx;
}
