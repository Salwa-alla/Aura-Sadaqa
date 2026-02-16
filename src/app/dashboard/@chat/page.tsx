"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { useSadaqa } from "@/components/context/sadaqa-context";

const chatSchema = z.object({
  message: z.string().min(1, "Message requis").max(2000),
});

type ChatForm = z.infer<typeof chatSchema>;
 
type Message = {    
  id: string;
  text: string;
  role: "user" | "assistant";
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isPending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  const { setStreaming, selectedQuartier } = useSadaqa();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChatForm>({ resolver: zodResolver(chatSchema) });

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const onSubmit = (data: ChatForm) => {
    startTransition(async () => {
      const userMsgId = `${Date.now()}-user`;
      setMessages((prev) => [
        ...prev,
        { id: userMsgId, text: data.message, role: "user" },
      ]);

      setStreaming(true);
      const aiMsgId = `${Date.now()}-ai`;
      let aiResponse = "";

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: data.message, quartier: selectedQuartier || undefined }),
        });
        if (!res.body) throw new Error("Réponse vide");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const text = decoder.decode(value);
          aiResponse += text;
          setMessages((prev) => {
            const existing = prev.find((m) => m.id === aiMsgId);
            if (existing) {
              return prev.map((m) =>
                m.id === aiMsgId ? { ...m, text: aiResponse } : m
              );
            }
            return [
              ...prev,
              { id: aiMsgId, text: aiResponse, role: "assistant" },
            ];
          });
        }
      } catch (error) {
        console.error("Erreur chat:", error);
        setMessages((prev) => [
          ...prev,
          {
            id: aiMsgId,
            text: "Une erreur est survenue. Veuillez réessayer.",
            role: "assistant",
          },
        ]);
      }

      reset();
      setStreaming(false);
    });
  };

  return (
    <div className="p-5 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-5">
        <div className="h-9 w-9 rounded-full bg-sadaqa-gold/15 flex items-center justify-center ring-1 ring-sadaqa-gold/40">
          <div className="h-4 w-4 rounded-full bg-sadaqa-gold" />
        </div>
        <div>
          <div className="font-semibold text-sm tracking-wide">Assistant Sadaqa AI</div>
          <div className="text-xs text-foreground/60">
            Répond aux bénévoles et donateurs en temps réel
          </div>
        </div>
        {isPending && (
          <motion.div
            aria-label="Sadaqa Pulse"
            className="ml-auto h-3 w-3 rounded-full bg-sadaqa-gold shadow-[0_0_18px_rgba(255,215,0,0.8)]"
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: [1, 1.25, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
          />
        )}
      </div>
      <div
        ref={listRef}
        className="flex-1 min-h-[260px] overflow-y-auto rounded-xl border border-foreground/10 bg-casa-night/40 p-4 shadow-inner"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              className={`mb-3 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
            >
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                  msg.role === "user"
                    ? "bg-sadaqa-gold text-casa-night shadow-[0_10px_25px_rgba(0,0,0,0.35)]"
                    : "bg-background/90 text-foreground shadow-[0_10px_25px_rgba(0,0,0,0.35)] border border-white/5"
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <form
        className="mt-5 flex items-center gap-3"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <input
          type="text"
          placeholder="Posez votre question sur Quffat, Iftar, Zakat, Sadaqa…"
          className="flex-1 rounded-xl border border-foreground/10 bg-background/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sadaqa-gold/70 focus:border-sadaqa-gold/70"
          {...register("message")}
          disabled={isPending}
        />
        <button
          type="submit"
          className="rounded-xl bg-sadaqa-gold px-4 py-2.5 text-sm font-semibold text-casa-night disabled:opacity-50 shadow-[0_10px_25px_rgba(0,0,0,0.45)] hover:bg-yellow-400 transition"
          disabled={isPending}
        >
          {isPending ? "…" : "Envoyer"}
        </button>
      </form>
      {errors.message && (
        <div className="mt-2 text-sm text-red-500">{errors.message.message}</div>
      )}
    </div>
  );
}
