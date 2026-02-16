"use server";
import { z } from "zod";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Pinecone } from "@pinecone-database/pinecone"; 

const chatInputSchema = z.object({
  message: z.string().min(1),
  quartier: z.string().optional(), 
});

export type ChatInput = z.infer<typeof chatInputSchema>;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? "";
const PINECONE_API_KEY = process.env.PINECONE_API_KEY ?? "";
const PINECONE_INDEX = process.env.PINECONE_INDEX ?? "ramadan-2026";

const client = new GoogleGenerativeAI(GEMINI_API_KEY);
const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });

async function retrieveContext(query: string, quartier?: string): Promise<string> {
  try {
    if (!PINECONE_API_KEY || !GEMINI_API_KEY) {
      return "Index indisponible (clés manquantes).";
    }
    const index = pinecone.Index(PINECONE_INDEX);
    const embeddingModel = client.getGenerativeModel({ model: "embedding-001" });
    
    const queryEmbedding = await embeddingModel.embedContent(query);
    const vector = queryEmbedding.embedding.values;

    const filter = quartier ? { quartier: { $eq: quartier } } : undefined;
    const results = await index.query({
      vector,
      topK: 5,
      includeMetadata: true,
      filter,
    });

    const contexts = results.matches
      .filter((m) => m.score && m.score > 0.5)
      .map((m) => m.metadata?.text || "")
      .join("\n");

    return contexts || "Aucun contexte pertinent trouvé.";
  } catch (error) {
    console.error("Erreur RAG:", error);
    return "Impossible de récupérer le contexte.";
  }
}

export async function* streamAnswer(input: ChatInput) {
  const parsed = chatInputSchema.safeParse(input);
  if (!parsed.success) {
    yield "Entrée invalide.";
    return;
  }

  try {
    const context = await retrieveContext(parsed.data.message, parsed.data.quartier);
    const systemPrompt = `Vous êtes Aura-Sadaqa, un assistant IA bienveillant et solidaire dédié à l'entraide citoyenne pendant Ramadan à Casablanca.

Votre ton est chaleureux, respectueux et spécifique au contexte marocain. Vous comprenez parfaitement les termes:
- Quffat Ramadan: paniers alimentaires de charité
- Iftar: le repas pour rompre le jeûne
- Zakat Al-Fitr: aumône obligatoire à la fin du Ramadan
- Sadaqa: aumône volontaire

Vous basez TOUJOURS vos réponses sur le contexte fourni ci-dessous. Si l'information ne s'y trouve pas, dites-le clairement.

Contexte des documents indexés:
${context}`;

    if (!GEMINI_API_KEY) {
      const words = (systemPrompt + "\n\nQuestion: " + parsed.data.message).split(" ");
      for (const w of words) {
        yield w + " ";
        await new Promise((r) => setTimeout(r, 15));
      }
      return;
    }
    const model = client.getGenerativeModel({ model: "gemini-2.0-flash" });
    const stream = await model.generateContentStream({
      contents: [
        {
          role: "user",
          parts: [{ text: systemPrompt + "\n\nQuestion: " + parsed.data.message }],
        },
      ],
    });

    for await (const chunk of stream.stream) {
      const text = chunk.candidates?.[0]?.content?.parts[0]?.text || "";
      if (text) {
        yield text;
      }
    }
  } catch (error) {
    console.error("Erreur streaming:", error);
    const fallback =
      "Je rencontre un problème pour contacter l’IA distante, " +
      "mais voici quand même une réponse basée sur les règles générales de l’association: " +
      "elle organise la distribution de Quffat Ramadan, les Iftars collectifs, " +
      "la gestion de la Zakat Al-Fitr et de la Sadaqa pour les familles les plus vulnérables à Casablanca.";
    const words = fallback.split(" ");
    for (const w of words) {
      yield w + " ";
      await new Promise((r) => setTimeout(r, 15));
    }
  }
}
