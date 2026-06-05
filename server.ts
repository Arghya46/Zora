
// import { config } from 'dotenv';
// import { resolve } from 'path';

// // Load .env from the project root explicitly
// config({ path: resolve(process.cwd(), '.env') });

// // Debug: confirm key is loading (remove after it works)

// import express from 'express';
// import path from 'path';
// // import 'dotenv/config'; 
// // import express from 'express';
// // import path from 'path';
// import { createServer as createViteServer } from 'vite';
// import { getPrediction, getStreamingPrediction } from './next-app/lib/groq';
// import { CHART_PROMPT_SYSTEM, HOROSCOPE_PROMPT_SYSTEM, DASHA_PROMPT_SYSTEM, CHAT_PROMPT_SYSTEM_GURU } from './next-app/lib/prompts';

import { config } from 'dotenv';
config();

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getPrediction, getStreamingPrediction } from './next-app/lib/groq';
import { CHART_PROMPT_SYSTEM, HOROSCOPE_PROMPT_SYSTEM, DASHA_PROMPT_SYSTEM, CHAT_PROMPT_SYSTEM_GURU } from './next-app/lib/prompts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse incoming bodies
  app.use(express.json());

  // API 1: sidereal chart generation
  app.post('/api/chart', async (req, res) => {
    try {
      const { name, dob, tob, city, timezone, lat, lon } = req.body;

      if (!name || !dob || !tob || !city) {
        res.status(400).json({ error: 'Missing mandatory birth details' });
        return;
      }

      const userPrompt = `
        Name: ${name}
        Date of Birth: ${dob}
        Time of Birth: ${tob}
        City: ${city}
        Timezone: ${timezone || 'IST'}
        Latitude: ${lat || 'Calculated automatically'}
        Longitude: ${lon || 'Calculated automatically'}
      `;

      const rawResponse = await getPrediction({
        systemPrompt: CHART_PROMPT_SYSTEM,
        userPrompt,
        temperature: 0.2,
        jsonMode: true,
      });

      const cleaned = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      const chartJson = JSON.parse(cleaned);

      res.json(chartJson);
    } catch (error: any) {
      console.error('Express /api/chart error:', error);
      res.status(500).json({ error: 'Failed to construct sidereal chart', details: error.message });
    }
  });

  // API 2: daily horoscope reading
  app.post('/api/horoscope', async (req, res) => {
    try {
      const { birthDetails, placements } = req.body;

      if (!birthDetails) {
        res.status(400).json({ error: 'Missing birth details' });
        return;
      }

      const todayString = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      const userPrompt = `
        Birth Details: ${JSON.stringify(birthDetails)}
        Sidereal Placements: ${JSON.stringify(placements || {})}
        Current Date context: ${todayString}
      `;

      const rawResponse = await getPrediction({
        systemPrompt: HOROSCOPE_PROMPT_SYSTEM,
        userPrompt,
        temperature: 0.7,
        jsonMode: true,
      });

      const cleaned = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      const resultObj = JSON.parse(cleaned);

      res.json(resultObj);
    } catch (error: any) {
      console.error('Express /api/horoscope error:', error);
      res.status(500).json({ error: 'Failed to generate personalized horoscope', details: error.message });
    }
  });

  // API 3: Vimshottari Dasha cycles
  app.post('/api/dasha', async (req, res) => {
    try {
      const { birthDetails, placements } = req.body;

      if (!birthDetails) {
        res.status(400).json({ error: 'Missing birth details or placements' });
        return;
      }

      const userPrompt = `
        Birth details: ${JSON.stringify(birthDetails)}
        Sidereal placements: ${JSON.stringify(placements || {})}
      `;

      const rawResponse = await getPrediction({
        systemPrompt: DASHA_PROMPT_SYSTEM,
        userPrompt,
        temperature: 0.3,
        jsonMode: true,
      });

      const cleaned = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      const dashaJson = JSON.parse(cleaned);

      res.json(dashaJson);
    } catch (error: any) {
      console.error('Express /api/dasha error:', error);
      res.status(500).json({ error: 'Failed to evaluate Vimshottari Dasha cycles', details: error.message });
    }
  });

  // API 4: Streaming SSE chat counseling
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, birthDetails, chartData, dashaData } = req.body;

      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: 'Messages list is required' });
        return;
      }

      const systemPrompt = CHAT_PROMPT_SYSTEM_GURU
        .replace('{{BIRTH_DETAILS}}', JSON.stringify(birthDetails || {}))
        .replace('{{PLACEMENTS}}', JSON.stringify(chartData || {}))
        .replace('{{DASHA}}', JSON.stringify(dashaData || {}));

      const conversationHistory = messages.map(msg => `${msg.role === 'user' ? 'User' : 'Guru Jyotish'}: ${msg.content}`).join('\n');
      const userPrompt = `
        Continue the dialogue respectfully as Guru Jyotish. Respond directly to the user's last message.
        
        Conversation History:
        ${conversationHistory}
      `;

      // Set headers for standard Server-Sent Events (SSE)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      try {
        const generator = getStreamingPrediction({
          systemPrompt,
          userPrompt,
          temperature: 0.6
        });

        for await (const chunk of generator) {
          res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        res.end();
      } catch (e: any) {
        console.error('Streaming completion error:', e);
        res.write(`data: ${JSON.stringify({ error: e.message })}\n\n`);
        res.end();
      }

    } catch (error: any) {
      console.error('Express /api/chat error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to initialize conversation stream', details: error.message });
      }
    }
  });

  // Hot module replacement or dev/prod server routing:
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
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer();
