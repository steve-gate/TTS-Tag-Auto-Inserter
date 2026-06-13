import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Type, Download } from "lucide-react";
import { useState } from "react";

interface ResultDisplayProps {
  text: string;
}

export function ResultDisplay({ text }: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tts-script-enhanced.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!text) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-12 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2 dark:text-white uppercase tracking-tight">
          <Type className="w-4 h-4" />
          Tagged Output
        </h2>
        <div className="flex gap-2">
          <button
            id="download-button"
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-sm transition-all dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Download .txt
          </button>
          
          <button
            id="copy-button"
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-all dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Text
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative group overflow-hidden">
        <div className="p-10 bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 dark:bg-slate-950 dark:border-slate-900 dark:shadow-none">
          <div className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200 leading-relaxed font-normal text-lg">
            {text.split(/(\[.*?\])/g).map((part, i) => {
              if (part.startsWith('[') && part.endsWith(']')) {
                return (
                  <span 
                    key={i} 
                    className="inline-block px-2 py-0.5 mx-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-900 text-white rounded-md dark:bg-white dark:text-slate-900"
                  >
                    {part.slice(1, -1)}
                  </span>
                );
              }
              return part;
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
