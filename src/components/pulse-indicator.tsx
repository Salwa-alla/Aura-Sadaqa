"use client";
import { motion } from "framer-motion";
import { useSadaqa } from "@/components/context/sadaqa-context";

export default function PulseIndicator() {
  const { isStreaming } = useSadaqa();
  if (!isStreaming) return null;
  return (
    <motion.div
      aria-label="Sadaqa Pulse"
      className="h-3 w-3 rounded-full bg-sadaqa-gold"
      initial={{ scale: 1, opacity: 0.8 }}
      animate={{ scale: [1, 1.25, 1], opacity: [0.8, 1, 0.8] }}
      transition={{ repeat: Infinity, duration: 1.2 }}
    />
  );
}
