import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT || 3000);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const MODEL = 'gemini-3.1-flash-lite';

const handleGeminiError = (error: any, res: any, defaultMsg: string) => {
  console.error(defaultMsg, error);
  if (error?.status === 'RESOURCE_EXHAUSTED' || error?.message?.includes('RESOURCE_EXHAUSTED') || error?.message?.includes('429')) {
    return res.status(429).json({
      error: 'Gemini API rate limit or quota exceeded on Free Tier. Please select a billing-enabled API key in the Settings > Secrets panel.'
    });
  }
  return res.status(500).json({ error: error.message || defaultMsg });
};

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString(), model: MODEL, uptime: process.uptime() });
});

// 1. AI Command Center / Assistant
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const chat = ai.chats.create({
      model: MODEL,
      config: { systemInstruction: 'You are Nexora AI, an elite AI Social Media Intelligence & Growth Strategist.' }
    });

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text || 'No response generated.' });
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to generate assistant response');
  }
});

// 2. Reel Analyzer
app.post('/api/ai/reel-analyzer', async (req, res) => {
  try {
    const { views, likes, comments, shares, saves, reach, watchTime, duration, niche, hookText } = req.body;
    const prompt = `Analyze this Instagram Reel based on metrics: Niche: ${niche || 'General'}, Views: ${views || 0}, Likes: ${likes || 0}, Comments: ${comments || 0}, Shares: ${shares || 0}, Saves: ${saves || 0}, Reach: ${reach || 0}.`;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json', systemInstruction: 'Expert Instagram Reel analyst.' }
    });
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to analyze reel');
  }
});

// 3. Trend Intelligence
app.post('/api/ai/trending', async (req, res) => {
  try {
    const { category, language } = req.body;
    const prompt = `Generate 6 current social media content trends for category "${category || 'All'}" in language "${language || 'English'}".`;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json', systemInstruction: 'Social media trend research assistant.' }
    });
    res.json(JSON.parse(response.text || '[]'));
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to fetch trending content');
  }
});

// 4. Content Studio
app.post('/api/ai/content-studio', async (req, res) => {
  try {
    const { topic, mode, platform, duration, language, category, tone } = req.body;
    const prompt = `Generate advanced social media content for topic "${topic}".`;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json', systemInstruction: 'Expert multilingual AI content creator.' }
    });
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to generate content');
  }
});

// 5. Hashtags
app.post('/api/ai/hashtags', async (req, res) => {
  try {
    const { topic, platform } = req.body;
    const prompt = `Generate categorized hashtag strategy for topic "${topic}".`;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json', systemInstruction: 'Hashtag growth expert.' }
    });
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to generate hashtags');
  }
});

// 6. Growth Strategist
app.post('/api/ai/strategy', async (req, res) => {
  try {
    const { currentFollowers, targetFollowers, niche, timeFrame, mainChallenge } = req.body;
    const prompt = `Build 90-day growth roadmap for niche "${niche}" going from ${currentFollowers} to ${targetFollowers}.`;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json', systemInstruction: 'Growth strategist.' }
    });
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to generate growth strategy');
  }
});

// 7. Competitor Intelligence
app.post('/api/ai/competitors', async (req, res) => {
  try {
    const { myHandle, competitorHandle, niche } = req.body;
    const prompt = `Perform competitor comparison between ${myHandle} and ${competitorHandle} in ${niche}.`;
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json', systemInstruction: 'Competitor analyst.' }
    });
    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    return handleGeminiError(error, res, 'Failed to analyze competitor');
  }
});

// 8. Multi-Agent Orchestrator Endpoint
app.post('/api/ai/orchestrate', async (req, res) => {
  try {
    const { goal, niche, language } = req.body;
    if (!goal) return res.status(400).json({ error: 'Goal is required' });

    const prompt = `As NEXORA, the Central AI Orchestrator, coordinate our 7 specialist agents to solve this creator goal: "${goal}" in niche "${niche || 'Digital Media'}" (Language: ${language || 'English'}).

Return a valid JSON object with:
{
  "orchestratorSummary": string,
  "participatingAgents": [
    { "agentName": string, "role": string, "status": string, "contribution": string }
  ],
  "unifiedStrategy": {
    "trendContext": string,
    "scriptAndHooks": { "hook": string, "scriptSummary": string },
    "growthRoadmap": string,
    "creativeThumbnail": string,
    "qualityAssessment": string
  }
}`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: 'You are NEXORA, the Central AI Orchestrator.'
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    return handleGeminiError(error, res, 'Multi-agent orchestration failed');
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (_, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Nexora AI server running on http://0.0.0.0:${PORT}`);
});
