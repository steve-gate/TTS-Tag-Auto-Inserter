import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import multer from "multer";

dotenv.config();

const upload = multer({ storage: multer.memoryStorage() });

let genAI: GoogleGenAI | null = null;

function getAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in environment variables.");
    }
    genAI = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return genAI;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log incoming requests for debugging
  app.use((req, res, next) => {
    console.log(`[Express Server] ${req.method} ${req.url}`);
    next();
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API routes handles both with and without trailing slashes
  app.all(["/api/upload-pdf", "/api/upload-pdf/"], upload.single("file"), async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method Not Allowed. Please use POST." });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      const ai = getAI();
      let response;
      try {
        console.log("Attempting PDF extraction using gemini-3.1-pro-preview...");
        response = await ai.models.generateContent({
          model: "gemini-3.1-pro-preview",
          contents: [
            {
              inlineData: {
                data: req.file.buffer.toString("base64"),
                mimeType: "application/pdf"
              }
            },
            "Extract all text from this PDF file. Return only the extracted text without any commentary."
          ]
        });
      } catch (proError) {
        console.warn("gemini-3.1-pro-preview failed for PDF extraction, falling back to gemini-3.5-flash:", proError);
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [
            {
              inlineData: {
                data: req.file.buffer.toString("base64"),
                mimeType: "application/pdf"
              }
            },
            "Extract all text from this PDF file. Return only the extracted text without any commentary."
          ]
        });
      }

      res.json({ text: response.text });
    } catch (error) {
      console.error("Gemini PDF Extraction Error:", error);
      res.status(500).json({ error: "Failed to extract text from PDF using AI. Please try again or paste the text manually." });
    }
  });

  app.all(["/api/tag", "/api/tag/"], async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method Not Allowed. Please use POST." });
    }

    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Missing text to process" });
    }

    try {
      const ai = getAI();
      let response;
      try {
        console.log("Analyzing text using gemini-3.1-pro-preview...");
        response = await ai.models.generateContent({
          model: "gemini-3.1-pro-preview",
          contents: `Analyze this text and insert TTS mood/context tags like [description], [sensory], [mystery], [tension], [action], [dialogue], [joy], [sadness], [fear], [anger], [whisper], [shout] where appropriate. Insert them at the start of relevant sections.

Text:
${text}`,
          config: {
            systemInstruction: "You are a professional script editor for Text-to-Speech (TTS). Your task is to analyze the provided text and insert relevant mood/context tags in square brackets. Return only the tagged text, preserving all original content. Use [description] for setting the scene and [sensory] for physical sensations.",
          },
        });
      } catch (proError) {
        console.warn("gemini-3.1-pro-preview failed for script tagging, falling back to gemini-3.5-flash:", proError);
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `Analyze this text and insert TTS mood/context tags like [description], [sensory], [mystery], [tension], [action], [dialogue], [joy], [sadness], [fear], [anger], [whisper], [shout] where appropriate. Insert them at the start of relevant sections.

Text:
${text}`,
          config: {
            systemInstruction: "You are a professional script editor for Text-to-Speech (TTS). Your task is to analyze the provided text and insert relevant mood/context tags in square brackets. Return only the tagged text, preserving all original content. Use [description] for setting the scene and [sensory] for physical sensations.",
          },
        });
      }

      res.json({ taggedText: response.text });
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to process text" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Vite in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
