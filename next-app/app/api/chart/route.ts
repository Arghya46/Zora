import { NextResponse } from 'next/server';
import { getPrediction } from '../../../../lib/groq';
import { CHART_PROMPT_SYSTEM } from '../../../../lib/prompts';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, dob, tob, city, timezone, lat, lon } = body;

    if (!name || !dob || !tob || !city) {
      return NextResponse.json(
        { error: 'Missing mandatory birth details' },
        { status: 400 }
      );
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

    return NextResponse.json(chartJson);
  } catch (error: any) {
    console.error('API /api/chart error:', error);
    return NextResponse.json(
      { error: 'Failed to construct sidereal chart', details: error.message },
      { status: 500 }
    );
  }
}
