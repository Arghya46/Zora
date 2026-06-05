import { NextResponse } from 'next/server';
import { getPrediction } from '../../../../lib/groq';
import { DASHA_PROMPT_SYSTEM } from '../../../../lib/prompts';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { birthDetails, placements } = body;

    if (!birthDetails) {
      return NextResponse.json(
        { error: 'Missing birth details or placements' },
        { status: 400 }
      );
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

    return NextResponse.json(dashaJson);
  } catch (error: any) {
    console.error('API /api/dasha error:', error);
    return NextResponse.json(
      { error: 'Failed to evaluate Vimshottari Dasha cycles', details: error.message },
      { status: 500 }
    );
  }
}
