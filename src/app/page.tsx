export default function Home() {
  return (
    <div className="min-h-screen bg-casa-night text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-28">
        <h1 className="text-3xl font-semibold">Aura‑Sadaqa</h1>
        <p className="mt-3 opacity-80">
          Assistant Ramadan Casablanca — démarrer le tableau de bord.
        </p>
        <a
          href="/dashboard"
          className="mt-6 inline-block rounded-md bg-sadaqa-gold px-5 py-2 font-medium text-casa-night"
        >
           Ouvrir le Dashboard  
        </a>
      </div>
    </div>
  );
}
