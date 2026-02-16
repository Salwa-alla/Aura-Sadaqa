export default function Loading() {
  return (
    <div className="p-4">
      <div className="animate-pulse h-4 w-32 rounded bg-sadaqa-gold/50" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-2/3 rounded bg-foreground/10" />
        <div className="h-3 w-1/2 rounded bg-foreground/10" />
      </div>
    </div>
  );
}
