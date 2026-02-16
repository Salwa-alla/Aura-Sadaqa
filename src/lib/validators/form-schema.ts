import { z } from "zod";

export const chatSchema = z.object({
  message: z.string().min(1, "Message requis").max(2000),
  quartier: z.string().optional(),
});

export const uploadSchema = z.object({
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
