/**
 * Groq API Client Utility with Gemini Fallback
 * This module manages requests to Groq (or falls back to Gemini if GROQ_API_KEY is not defined)
 * to ensure robust execution in any environment.
 */

import { GoogleGenAI } from '@google/genai';

/**
 * Normalizes call to Groq API or falls back to Gemini API
 */
export async function getPrediction(params: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  jsonMode?: boolean;
}) {
  const { systemPrompt, userPrompt, temperature = 0.5, jsonMode = false } = params;

  const groqApiKey = process.env.GROQ_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (groqApiKey) {
    // Actual Groq API Call
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature,
          response_format: jsonMode ? { type: 'json_object' } : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API returned error status: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';
      return content;
    } catch (error) {
      console.error('Groq prediction failed, falling back to Gemini if available:', error);
      if (!geminiApiKey) throw error;
    }
  }

  // Fallback to Gemini if Groq is not available or failed
  if (geminiApiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5', // high-performance modern model
        config: {
          systemInstruction: systemPrompt,
          temperature,
          responseMimeType: jsonMode ? 'application/json' : 'text/plain',
        },
        contents: [userPrompt],
      });

      return response.text || '';
    } catch (geminiError) {
      console.error('Gemini fallback prediction failed:', geminiError);
      throw geminiError;
    }
  }

  throw new Error('No API keys configured. Please configure either GROQ_API_KEY or GEMINI_API_KEY.');
}

/**
 * Handles streaming completions for SSE responses
 */
export async function* getStreamingPrediction(params: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}) {
  const { systemPrompt, userPrompt, temperature = 0.6 } = params;

  const groqApiKey = process.env.GROQ_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (groqApiKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq streaming request failed with status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine) continue;
            if (cleanLine.startsWith('data: ')) {
              const dataStr = cleanLine.slice(6);
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                const chunk = parsed.choices?.[0]?.delta?.content;
                if (chunk) {
                  yield chunk;
                }
              } catch (e) {
                // Ignore parse errors of incomplete parts
              }
            }
          }
        }
      }
      return;
    } catch (error) {
      console.error('Groq stream failed, falling back to Gemini:', error);
      if (!geminiApiKey) throw error;
    }
  }

  // Fallback streaming to Gemini API
  if (geminiApiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5',
        config: {
          systemInstruction: systemPrompt,
          temperature,
        },
        contents: [userPrompt],
      });

      for await (const chunk of responseStream) {
        if (chunk.text) {
          yield chunk.text;
        }
      }
    } catch (geminiError) {
      console.error('Gemini fallback stream failed:', geminiError);
      throw geminiError;
    }
  } else {
    throw new Error('No API keys configured.');
  }
}
