"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { vectorizeDocuments, type UploadInput } from "@/actions/vector-action";
import { useSadaqa } from "@/components/context/sadaqa-context";

const formSchema = z.object({
  quartier: z.string().min(1, "Quartier requis"),
  files: z
    .any()
    .refine(
      (files) => files && files.length > 0,
      "Au moins un fichier PDF requis"
    )
    .refine(
      (files) => Array.from(files as FileList).every((f) => f.type === "application/pdf"),
      "Seuls les PDF sont supportés"
    ),
});

type FormValues = z.infer<typeof formSchema>;

function NeighborhoodCard(props: {
  title: string;
  subtitle: string;
  statusLabel: string;
  statusColor: string;
  metricLabel: string;
  percent: number;
  volunteers: number;
}) {
  return (
    <div className="rounded-xl border border-foreground/15 bg-black/40 px-4 py-3 shadow-[0_12px_30px_rgba(0,0,0,0.6)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-foreground">{props.title}</div>
          <div className="text-[11px] text-foreground/60">{props.subtitle}</div>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ${props.statusColor}`}
        >
          {props.statusLabel}
        </span>
      </div>
      <div className="mt-3 text-[11px] text-foreground/70">{props.metricLabel}</div>
      <div className="mt-1 h-2 w-full rounded-full bg-black/40">
        <div
          className="h-2 rounded-full bg-sadaqa-gold"
          style={{ width: `${props.percent}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-foreground/70">
        <span>{props.percent}%</span>
        <span>{props.volunteers} Volunteers</span>
        <button className="rounded-full border border-foreground/25 bg-background/80 px-3 py-0.5 text-[10px] font-medium">
          View Map
        </button>
      </div>
    </div>
  );
}

export default function ExplorerPage() {
  const [indexed, setIndexed] = useState<Array<{ id: string; name: string; quartier: string }>>([]);
  const { setQuartier, setActiveDocument } = useSadaqa();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  const onSubmit = async (values: FormValues) => {
    const payload: UploadInput = {
      quartier: values.quartier,
      files: Array.from(values.files as FileList).map((f) => ({
        name: f.name,
        type: f.type,
        size: f.size,
      })),
    };
    const res = await vectorizeDocuments(payload);
    if (res.ok) {
      setIndexed(res.indexed);
      setQuartier(values.quartier);
      if (res.indexed.length > 0) {
        setActiveDocument({ id: res.indexed[0].id, name: res.indexed[0].name });
      }
      reset();
    }
  };

  return (
    <div className="p-5 h-full flex flex-col">
      <div className="mb-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-semibold text-sm tracking-wide">Ramadan 2026 Status</div>
            <div className="text-[11px] text-foreground/60 uppercase tracking-[0.16em]">
              Neighborhood distribution
            </div>
          </div>
          <span className="rounded-full border border-foreground/15 bg-background/80 px-3 py-1 text-[10px] uppercase tracking-wide text-foreground/70">
            Casablanca
          </span>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search Casablanca neighborhoods..."
            className="w-full rounded-full border border-foreground/15 bg-black/40 px-4 py-2.5 text-xs text-foreground/90 placeholder:text-foreground/50 outline-none focus:ring-2 focus:ring-sadaqa-gold/70"
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] text-foreground/50">
            ⌕
          </span>
        </div>
      </div>
      <div className="space-y-3 text-xs text-foreground/80">
        <NeighborhoodCard
          title="Maarif"
          subtitle="Central Casablanca"
          statusLabel="Active"
          statusColor="bg-emerald-500"
          metricLabel="Quffat Baskets"
          percent={82}
          volunteers={124}
        />
        <NeighborhoodCard
          title="Anfa"
          subtitle="Coastal District"
          statusLabel="Restocking"
          statusColor="bg-amber-500"
          metricLabel="Quffat Baskets"
          percent={45}
          volunteers={89}
        />
        <NeighborhoodCard
          title="Sidi Bernoussi"
          subtitle="Industrial Zone"
          statusLabel="Critical"
          statusColor="bg-red-600"
          metricLabel="Quffat Baskets"
          percent={28}
          volunteers={61}
        />
      </div>
      <div className="mt-6 border-t border-foreground/10 pt-3">
        <div className="text-[11px] mb-2 text-foreground/60 uppercase tracking-[0.16em]">
          Documents indexés
        </div>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-3" noValidate>
        <input
          type="text"
          placeholder="Quartier (ex: Sidi Bernoussi)"
          className="w-full rounded-xl border border-foreground/10 bg-background/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sadaqa-gold/70 focus:border-sadaqa-gold/70"
          {...register("quartier")}
        />
        {errors.quartier && (
          <div className="text-sm text-red-500">{errors.quartier.message}</div>
        )}
        <input
          type="file"
          multiple
          accept="application/pdf"
          className="w-full rounded-xl border border-dashed border-foreground/20 bg-background/60 px-3 py-2.5 text-xs text-foreground/70 file:mr-3 file:rounded-md file:border-0 file:bg-sadaqa-gold file:px-3 file:py-1 file:text-[11px] file:font-medium file:text-casa-night hover:border-foreground/40 transition"
          {...register("files")}
        />
        {errors.files && (
          <div className="text-sm text-red-500">{errors.files.message as string}</div>
        )}
        <button
          type="submit"
          className="rounded-md bg-sadaqa-gold px-4 py-2 font-medium text-casa-night"
          disabled={isSubmitting}
        >
          Indexer
        </button>
      </form>
      {indexed.length > 0 && (
        <div className="mt-3">
          <div className="text-xs mb-2 text-foreground/70">Derniers uploads</div>
          <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {indexed.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-foreground/10 bg-background/90 px-3 py-2 text-xs"
              >
                <div className="flex flex-col">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-[10px] opacity-70">Quartier: {d.quartier}</span>
                </div>
                <span className="rounded-full bg-casa-night/80 px-2 py-0.5 text-[10px] text-background">
                  PDF
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      </div>
    </div>
  );
}
