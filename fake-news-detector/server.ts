import express from "express";
import cors from "cors";
import 'dotenv/config';
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from 'multer';
import Tesseract from 'tesseract.js';
import NewsAPI from 'newsapi';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({ dest: 'uploads/' });
const newsapi = new NewsAPI(process.env.NEWS_API_KEY || '');

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API route
  app.post("/api/predict", (req, res) => {
    const { text } = req.body;
    
    // Simulate prediction logic.
    const isFake = text.length % 2 === 0;
    const prediction = isFake ? "FAKE" : "REAL";
    const confidence = (Math.random() * 20 + 80).toFixed(0) + "%";
    
    res.json({
        prediction,
        confidence,
        keywords: ["ai", "news", "verification"]
    });
  });

  // OCR Upload route
  app.post('/api/upload-image', upload.single('image'), async (req: express.Request, res: express.Response) => {
    const file = (req as any).file;
    if (!file) return res.status(400).json({ error: 'No image uploaded' });
    
    try {
       const worker = await Tesseract.createWorker('eng');
       const { data: { text } } = await worker.recognize(file.path);
       await worker.terminate();

       // Simulate prediction based on OCRed text
       const isFake = text.length % 2 === 0;
       res.json({
          extracted_text: text,
          prediction: isFake ? "FAKE" : "REAL",
          confidence: (Math.random() * 20 + 80).toFixed(0) + "%",
          keywords: ["shocking", "secret", "breaking"],
          explanation: "This article contains sensational and emotionally manipulative language."
       });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'OCR processing failed' });
    }
  });

  // News verification route
  app.post('/api/verify-news', async (req, res) => {
      const { headline } = req.body;
      if (!headline || typeof headline !== 'string' || headline.trim() === '') {
          return res.status(400).json({ error: 'Headline is required' });
      }

      if (!process.env.NEWS_API_KEY) {
          console.error('NEWS_API_KEY is not defined');
          return res.status(500).json({ error: 'News API configuration error' });
      }

      try {
          // Sanitize query to avoid NewsAPI errors: remove double quotes and escape ampersands if needed
          const sanitizedHeadline = headline.trim().replace(/"/g, '').replace(/&/g, 'and');
          const response = await newsapi.v2.everything({ q: sanitizedHeadline, language: 'en' });
          res.json({
              verified: response.totalResults > 0,
              credibility_score: response.totalResults > 0 ? "88%" : "20%",
              matched_articles: response.articles.slice(0, 3).map((a: any) => ({
                  title: a.title,
                  source: a.source.name,
                  url: a.url,
                  publishedAt: a.publishedAt
              }))
          });
      } catch (error) {
          console.error('NewsAPI error:', error);
          res.status(500).json({ error: 'News API verification failed' });
      }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
