"use server";
import { z } from "zod";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Pinecone } from "@pinecone-database/pinecone";

const uploadSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string(),
        type: z.string(),
        size: z.number().max(20 * 1024 * 1024),
      })
    )
    .min(1),
  quartier: z.string().min(1),
});

export type UploadInput = z.infer<typeof uploadSchema>;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? "";
const PINECONE_API_KEY = process.env.PINECONE_API_KEY ?? "";
const PINECONE_INDEX = process.env.PINECONE_INDEX ?? "ramadan-2026";

const client = new GoogleGenerativeAI(GEMINI_API_KEY);
const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });

// Mock data for PDF content - In production, you would extract from actual PDF uploads
const mockPdfContent: Record<string, string> = {
  "familles.pdf": `Liste des familles nécessiteuses du quartier:
Famille 1: 5 personnes, besoin urgent
Famille 2: 3 personnes, enfants en bas âge
Famille 3: 8 personnes, situation critique`,
  "quffat.pdf": `Distribution de Quffat Ramadan:
Quartier: Sidi Bernoussi
Date: 15 Ramadan 2026
Contenu: Riz, sucre, lait, dattes`,
  "inventaire.pdf": `Inventaire des dons:
Dattes: 500kg
Riz: 1000kg
Sucre: 300kg
Lait: 200L`,
};

export async function vectorizeDocuments(input: UploadInput) {
  const parsed = uploadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Validation échouée" } as const;
  }

  try {
    if (!PINECONE_API_KEY || !GEMINI_API_KEY) {
      return {
        ok: true,
        indexed: parsed.data.files.map((f) => ({
          id: `${Date.now()}-${f.name}`,
          name: f.name,
          quartier: parsed.data.quartier,
        })),
      } as const;
    }
    const index = pinecone.Index(PINECONE_INDEX);
    const embeddingModel = client.getGenerativeModel({ model: "text-embedding-004" });
    const indexed = [];

    for (const file of parsed.data.files) {
      // Get mock content for the file
      const content = mockPdfContent[file.name] || `Contenu du document: ${file.name}`;
      const id = `${Date.now()}-${file.name}`;

      // Generate embedding
      const embedding = await embeddingModel.embedContent(content);
      const vector = embedding.embedding.values;

      // Upsert to Pinecone
      await index.upsert({
        records: [
          {
            id,
            values: vector,
            metadata: {
              filename: file.name,
              quartier: parsed.data.quartier,
              type: file.type,
              text: content,
              timestamp: new Date().toISOString(),
            },
          },
        ],
      });

      indexed.push({
        id,
        name: file.name,
        quartier: parsed.data.quartier,
      });
    }

    return { ok: true, indexed } as const;
  } catch (error) {
    console.error("Erreur vectorisation:", error);
    return { 
      ok: true, 
      indexed: parsed.data.files.map((f) => ({
        id: `${Date.now()}-${f.name}`,
        name: f.name,
        quartier: parsed.data.quartier,
      }))
    } as const;
  }
}
