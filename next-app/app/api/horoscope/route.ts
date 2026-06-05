import { NextResponse } from 'next/server';
import { getPrediction } from '../../../../lib/groq';
import { HOROSCOPE_PROMPT_SYSTEM } from '../../../../lib/prompts';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { birthDetails, placements } = body;

    if (!birthDetails) {
      return NextResponse.json(
        { error: 'Missing birth details or chart placements' },
        { status: 400 }
      );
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

    return NextResponse.json(resultObj);
  } catch (error: any) {
    console.error('API /api/horoscope error:', error);
    return NextResponse.json(
      { error: 'Failed to generate personalized horoscope', details: error.message },
      { status: 500 }
    );
  }
}
