export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-casa-night via-casa-night/90 to-black text-foreground flex items-center">
      <div className="mx-auto max-w-5xl px-6 py-16 w-full">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center">
          <div className="relative hidden h-32 w-32 sm:block">
            <div className="absolute inset-0 rounded-full bg-sadaqa-gold/90 shadow-[0_0_35px_rgba(255,215,0,0.85)]" />
            <div className="absolute inset-[6px] translate-x-[6px] rounded-full bg-casa-night" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-sadaqa-gold/15 px-3 py-1 text-xs uppercase tracking-wide text-sadaqa-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-sadaqa-gold" />
              Aura‑Sadaqa
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Assistant Ramadan Casablanca
            </h1>
            <p className="mt-3 max-w-xl text-sm text-foreground/80">
              Démarrer le tableau de bord pour coordonner Quffat, Iftar, Zakat et Sadaqa
              avec les bénévoles de Casablanca.
            </p>
            <a
              href="/dashboard"
              className="mt-7 inline-flex items-center rounded-full bg-sadaqa-gold px-6 py-2.5 text-sm font-semibold text-casa-night shadow-[0_15px_40px_rgba(0,0,0,0.55)] transition hover:bg-sadaqa-gold/90"
            >
              Ouvrir le Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
