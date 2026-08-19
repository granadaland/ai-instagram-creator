import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

// Initialize Gemini SDK for server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 images
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Route: Analyze Brand Logo / Image via Gemini
  app.post('/api/analyze-brand', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: 'Missing image data' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: {
          parts: [
            {
              inlineData: {
                data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
                mimeType: mimeType || 'image/png',
              },
            },
            {
              text: 'Analyze this image. It is a brand logo or reference image for an Instagram feed. Describe the dominant color palette (with hex codes if possible), the visual tone (e.g., minimalist, playful, elegant, corporate), and the overall stylistic concept. Provide a short, concise summary that can be used to instruct another AI on how to design matching content.',
            },
          ],
        },
      });

      res.json({ analysis: response.text });
    } catch (error: any) {
      console.error('Error analyzing brand:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route: Generate Images using Gemini Image generation
  app.post('/api/generate-image', async (req, res) => {
    try {
      const { prompt, aspectRatio = '1:1', imageSize = '1K' } = req.body;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image',
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio,
            imageSize,
          }
        }
      });

      const images = [];
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            images.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
          }
        }
      }

      res.json({ images });
    } catch (error: any) {
      console.error('Error generating image:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route: High Thinking for Complex Content Strategy (Using gemini-3.1-pro-preview)
  app.post('/api/think-strategy', async (req, res) => {
    try {
      const { prompt } = req.body;
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
        }
      });
      res.json({ result: response.text });
    } catch (error: any) {
      console.error('Error in thinking strategy:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route: Proxy to Custom OpenAI Compatible Endpoint (Geraikita)
  app.post('/api/proxy/geraikita', async (req, res) => {
    try {
      const { apiKey, model, messages, temperature = 0.7 } = req.body;
      if (!apiKey || !model || !messages) {
        return res.status(400).json({ error: 'Missing apiKey, model, or messages' });
      }

      const fetchResponse = await fetch('https://ai.geraikita.com/v1/claude/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          messages,
          temperature
        })
      });

      if (!fetchResponse.ok) {
        const errText = await fetchResponse.text();
        throw new Error(`Geraikita API error: ${fetchResponse.status} ${errText}`);
      }

      const data = await fetchResponse.json();
      res.json(data);
    } catch (error: any) {
      console.error('Error proxying to Geraikita:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
