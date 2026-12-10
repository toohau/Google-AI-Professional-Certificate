import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

interface NotebookInput {
  title: string;
  origin: string;
  content: string;
}

interface SynthesizePayload {
  projectName: string;
  authorName: string;
  githubUsername: string;
  repoName: string;
  notebooks: NotebookInput[];
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/synthesize", async (req, res) => {
    const body = req.body as Partial<SynthesizePayload>;
    if (!body || !Array.isArray(body.notebooks) || body.notebooks.length === 0) {
      res.status(400).json({
        error: "Please include at least one Google Notebook source before synthesizing.",
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "Gemini API key is not configured in Settings > Secrets. Add GEMINI_API_KEY or continue using the built-in template compiler.",
      });
      return;
    }

    const combinedNotes = body.notebooks
      .map(
        (nb, idx) =>
          `### Source ${idx + 1}: ${nb.title || "Untitled"} (${nb.origin || "Google Notebook"})\n${(nb.content || "").slice(0, 12000)}`
      )
      .join("\n\n---\n\n");

    const prompt = [
      `You are helping a designer and developer consolidate their Google Notebook research notes into a cohesive GitHub repository and portfolio showcase.`,
      `Project / Portfolio Title: ${body.projectName || "Design & Engineering Portfolio"}`,
      `Author: ${body.authorName || "Portfolio Creator"}`,
      `GitHub Target: ${body.githubUsername || "username"}/${body.repoName || "portfolio"}`,
      "",
      "Consolidated Notebook Sources:",
      combinedNotes,
      "",
      "Produce:",
      "1. executiveSummary: A concise 2-3 sentence editorial summary tying the notebook research together for the portfolio hero and README overview.",
      "2. consolidatedMarkdown: A clean, well-structured Markdown document suitable for docs/notebook-synthesis.md summarizing insights, design decisions, and technical findings across all sources.",
      "3. readmeHighlights: 3-5 crisp bullet points summarizing key engineering & design outcomes for the GitHub README.",
      "4. suggestedCaseStudies: Up to 3 structured portfolio case studies derived from the notebook sources, each with title, discipline, summary (2 sentences), and 3 concise deliverables.",
    ].join("\n");

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Return accurate, grounded, concise technical and editorial prose derived strictly from the provided notebook sources. Avoid hype or placeholder buzzwords.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              consolidatedMarkdown: { type: Type.STRING },
              readmeHighlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestedCaseStudies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    discipline: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    deliverables: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to synthesize notebook sources.";
      console.error("Gemini synthesis error:", message);
      res.status(502).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
