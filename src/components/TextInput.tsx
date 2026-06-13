import { motion } from "motion/react";
import { Send, Loader2, FileUp, FileText } from "lucide-react";
import React, { useCallback, useState } from "react";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  isUploading: boolean;
}

export function TextInput({ value, onChange, onSubmit, onFileUpload, isLoading, isUploading }: TextInputProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === "application/pdf" || file.name.endsWith(".pdf"))) {
      onFileUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div className="space-y-6">
      <div 
        className={`relative group transition-all duration-300 ${isDragging ? 'scale-[1.01]' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <textarea
          id="source-text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your story or script here, or drop a PDF file..."
          className={`w-full h-80 p-8 text-lg bg-white border-2 border-dashed rounded-3xl shadow-sm focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 transition-all dark:bg-slate-900 dark:border-slate-800 dark:text-white dark:focus:ring-white/5 dark:focus:border-white resize-none font-sans scrollbar-hide ${
            isDragging ? 'border-slate-900 bg-slate-50 dark:border-white dark:bg-slate-800' : 'border-slate-100'
          }`}
        />
        
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-3xl z-10">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-slate-900 dark:text-white" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Extracting text from PDF...</p>
            </div>
          </div>
        )}

        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/5 pointer-events-none rounded-3xl">
            <div className="flex flex-col items-center gap-2 text-slate-900 dark:text-white">
              <FileUp className="w-12 h-12" />
              <span className="font-semibold text-xl">Drop PDF to extract text</span>
            </div>
          </div>
        )}

        <div className="absolute bottom-6 left-6 flex items-center gap-4">
          <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-full text-xs font-medium transition-colors dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700">
            <FileText className="w-3.5 h-3.5" />
            Upload PDF
            <input 
              type="file" 
              className="hidden" 
              accept=".pdf,application/pdf" 
              onChange={handleFileChange}
            />
          </label>
        </div>

        <div className="absolute bottom-6 right-8 text-[10px] text-slate-400 font-mono uppercase tracking-widest bg-white/50 backdrop-blur-sm px-2 py-1 rounded dark:bg-slate-900/50">
          {value.length} characters
        </div>
      </div>
      
      <button
        id="process-button"
        onClick={onSubmit}
        disabled={isLoading || isUploading || !value.trim()}
        className="w-full py-5 px-8 bg-slate-900 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-slate-900/10 active:scale-[0.98] dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 dark:shadow-white/5"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Analyzing with Gemini...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            Enhance Script for TTS
          </>
        )}
      </button>
    </div>
  );
}
