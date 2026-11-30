import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API endpoint for AI Goddess Oracle & Tail Motion generation
  app.post('/api/oracle', async (req, res) => {
    try {
      const { prompt } = req.body;
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt || 'Describe the celestial kitsune goddess and her 9-tail aura motion.',
        config: {
          systemInstruction:
            'You are the Celestial Kitsune Oracle, presiding over Fedora Cosmic Atomic. Provide poetic, mystical wisdom about energy aura flows, nine-tailed celestial motion, and atomic system boot states.',
        },
      });
      res.json({ text: response.text || 'Celestial aura flows harmoniously.' });
    } catch (error: any) {
      console.error('Gemini oracle error:', error);
      res.status(500).json({ error: error.message || 'AI Oracle unavailable' });
    }
  });

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
