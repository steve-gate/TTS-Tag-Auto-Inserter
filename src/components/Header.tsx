import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="mb-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-2 px-3 py-1 mb-4 text-xs font-medium tracking-wider uppercase bg-slate-100 text-slate-600 rounded-full dark:bg-slate-800 dark:text-slate-400"
      >
        <Sparkles className="w-3 h-3" />
        AI Content Enhancement
      </motion.div>
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-5xl"
      >
        TTS Tag Auto-Inserter
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-4 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
      >
        Optimize your scripts for Text-to-Speech by automatically adding mood, emotion, and context tags.
      </motion.p>
    </header>
  );
}
