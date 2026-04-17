import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { handleUpload } from '@vercel/blob/client';
import { del } from '@vercel/blob';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vercel Blob Delete Handler
  app.delete('/api/upload/delete', async (request, response) => {
    try {
      const url = request.query.url as string;
      if (!url) return response.status(400).json({ error: 'URL is required' });
      await del(url);
      return response.status(200).json({ success: true });
    } catch (error) {
      console.error('Blob delete error:', error);
      return response.status(400).json({ error: (error as Error).message });
    }
  });

  // Vercel Blob Upload Handler
  app.post('/api/upload', async (request, response) => {
    try {
      const jsonResponse = await handleUpload({
        body: request.body,
        request,
        onBeforeGenerateToken: async (pathname) => {
          // In a real app, you would verify the user's session here
          return {
            allowedContentTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
            tokenPayload: JSON.stringify({
              // Optional: Add metadata for onUploadCompleted
            }),
          };
        },
        onUploadCompleted: async ({ blob, tokenPayload }) => {
          console.log('Upload completed:', blob.url);
        },
      });

      return response.status(200).json(jsonResponse);
    } catch (error) {
      console.error('Blob upload error:', error);
      return response.status(400).json({ 
        error: (error as Error).message 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
