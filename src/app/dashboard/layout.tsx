import type { ReactNode } from "react";
import { SadaqaProvider } from "@/components/context/sadaqa-context";
import PulseIndicator from "@/components/pulse-indicator";

export default function DashboardLayout({
  children,
  chat,
  explorer,
}: {
  children: ReactNode;
  chat: ReactNode;
  explorer: ReactNode;
}) {
  return (
    <SadaqaProvider>
      <div className="min-h-screen bg-gradient-to-br from-casa-night via-casa-night/90 to-black text-foreground">
        <header className="border-b border-foreground/10 bg-black/20 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="hidden sm:block h-9 w-9 relative">
                <div className="absolute inset-0 rounded-full bg-sadaqa-gold/90 shadow-[0_0_25px_rgba(255,215,0,0.85)]" />
                <div className="absolute inset-[4px] translate-x-[4px] rounded-full bg-casa-night" />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-sadaqa-gold/15 px-3 py-1 text-xs uppercase tracking-wide text-sadaqa-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-sadaqa-gold" />
                  Aura‑Sadaqa
                </div>
                <div className="mt-2 text-sm text-white">
                  Plateforme d&rsquo;entraide Ramadan – Casablanca
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end text-xs text-white">
                <span>Ramadan 2026</span>
                <span>Quffat · Iftar · Zakat · Sadaqa</span>
              </div>
              <PulseIndicator />
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 pt-4 flex items-center justify-between text-xs text-foreground/80 lg:hidden">
          <div className="inline-flex rounded-full bg-black/30 p-1">
            <span className="px-3 py-1 rounded-full bg-sadaqa-gold text-casa-night font-semibold">
              Explorer
            </span>
            <span className="px-3 py-1 rounded-full text-foreground/70">
              AI Assistant
            </span>
          </div>
        </div>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
          <section className="rounded-2xl border border-foreground/10 bg-background/80 shadow-[0_18px_45px_rgba(0,0,0,0.55)] backdrop-blur-md">
            {chat}
          </section>
          <section className="rounded-2xl border border-foreground/10 bg-background/80 shadow-[0_18px_45px_rgba(0,0,0,0.55)] backdrop-blur-md">
            {explorer}
          </section>
        </main>
        <div className="pointer-events-none fixed inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/60 to-transparent" />
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-foreground/15 bg-black/90 text-[11px] text-foreground/80 lg:hidden">
          <div className="mx-auto flex max-w-sm items-center justify-around py-2">
            <button className="flex flex-col items-center gap-1 text-sadaqa-gold">
              <span className="h-4 w-4 rounded-full border border-sadaqa-gold flex items-center justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-sadaqa-gold" />
              </span>
              <span>Explorer</span>
            </button>
            <button className="flex flex-col items-center gap-1">
              <span className="h-4 w-4 rounded-full border border-foreground/40" />
              <span>Map</span>
            </button>
            <button className="flex flex-col items-center gap-1">
              <span className="h-4 w-4 rounded-full border border-foreground/40" />
              <span>Families</span>
            </button>
            <button className="flex flex-col items-center gap-1">
              <span className="h-4 w-4 rounded-full border border-foreground/40" />
              <span>Profile</span>
            </button>
          </div>
        </nav>
        {children}
      </div>
    </SadaqaProvider>
  );
}
