import { GoogleGenerativeAI } from '@google/genai';
import type { AIBriefData } from '../types';

const PROMPT = `You are a financial news analyst. Return a JSON object (no markdown) with today's top 3 financial market stories and sector performance data.

Format:
{
  "stories": [
    { "emoji": "📈", "headline": "Short headline under 12 words", "detail": "2-sentence context and market impact" }
  ],
  "sectors": [
    { "name": "Technology", "change": 2.1 }
  ]
}

Include these sectors: Technology, Semiconductors, Consumer Discretionary, Healthcare, Financials, Real Estate, Energy, Crypto.
Sector "change" is today's approximate % change (positive or negative float).
Sort sectors from highest to lowest change.
Base everything on actual current market conditions and today's major financial news.`;

export async function fetchMarketBrief(): Promise<AIBriefData> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');

  const genai = new GoogleGenerativeAI(apiKey);
  const model = genai.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent(PROMPT);
  const raw = result.response.text();

  // Strip markdown code fences if present
  const cleaned = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();

  const parsed = JSON.parse(cleaned) as AIBriefData;
  return parsed;
}
