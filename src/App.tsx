/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Header } from "./components/Header.tsx";
import { TextInput } from "./components/TextInput.tsx";
import { ResultDisplay } from "./components/ResultDisplay.tsx";
import { motion } from "motion/react";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [resultText, setResultText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload-pdf", {
        method: "POST",
        body: formData,
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to extract text from PDF");
        } else {
          throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
        }
      }

      if (!contentType || !contentType.includes("application/json")) {
        const bodyText = await response.text();
        console.error("Non-JSON PDF Upload response text:", bodyText);
        throw new Error(`Server did not return JSON. Content-type: ${contentType}. Body: ${bodyText.slice(0, 300)}`);
      }

      const data = await response.json();
      setInputText(data.text);
    } catch (err) {
      console.error("Upload Error:", err);
      setError(err instanceof Error ? err.message : "Failed to upload and parse PDF");
    } finally {
      setIsUploading(false);
    }
  };

  const handleProcess = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/tag", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: inputText }),
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to process text");
        } else {
          const textError = await response.text();
          throw new Error(`Server returned error: ${response.status} ${response.statusText}. Content-type: ${contentType}`);
        }
      }

      if (!contentType || !contentType.includes("application/json")) {
        const bodyText = await response.text();
        console.error("Non-JSON Processing response text:", bodyText);
        throw new Error(`Server did not return JSON. Content-type: ${contentType}. Body: ${bodyText.slice(0, 300)}`);
      }

      const data = await response.json();
      setResultText(data.taggedText);
    } catch (err) {
      console.error("Analysis Error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong during analysis");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-slate-200 dark:selection:bg-slate-800">
      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <Header />
        
        <main className="mt-8">
          <TextInput
            value={inputText}
            onChange={setInputText}
            onFileUpload={handleFileUpload}
            onSubmit={handleProcess}
            isLoading={isLoading}
            isUploading={isUploading}
          />

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30"
            >
              {error}
            </motion.div>
          )}

          <ResultDisplay text={resultText} />
        </main>

        <footer className="mt-20 text-center text-xs text-slate-400 dark:text-slate-600 uppercase tracking-widest font-medium">
          Powered by Gemini 3.5 Flash • Designed for TTS Optimization
        </footer>
      </div>
    </div>
  );
}
