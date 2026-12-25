import { GoogleGenAI } from '@google/genai';

/**
 * Creates a server-side GoogleGenAI client configured with the required
 * AI Studio telemetry header. Never import this module from client components.
 */
export function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}
