import { NextResponse } from "next/server";
import { streamAnswer } from "@/actions/chat-action";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message: string = body?.message ?? "";
  const quartier: string | undefined = body?.quartier ?? undefined;
  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message requis" }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamAnswer({ message, quartier })) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch {
        controller.enqueue(
          encoder.encode("Une erreur est survenue. Veuillez réessayer.")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
