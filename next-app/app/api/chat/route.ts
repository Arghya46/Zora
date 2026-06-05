import { CHAT_PROMPT_SYSTEM_GURU } from '../../../../lib/prompts';
import { getStreamingPrediction } from '../../../../lib/groq';

// Next.js Route supporting Streaming Response
export async function POST(request: Request) {
  try {
    const { messages, birthDetails, chartData, dashaData } = await request.clone().json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Messages list is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Format the system instruction
    const systemPrompt = CHAT_PROMPT_SYSTEM_GURU
      .replace('{{BIRTH_DETAILS}}', JSON.stringify(birthDetails || {}))
      .replace('{{PLACEMENTS}}', JSON.stringify(chartData || {}))
      .replace('{{DASHA}}', JSON.stringify(dashaData || {}));

    // Format final user prompts with standard conversation histories
    const conversationHistory = messages.map(msg => `${msg.role === 'user' ? 'User' : 'Guru Jyotish'}: ${msg.content}`).join('\n');
    const userPrompt = `
      Continue the dialogue respectfully as Guru Jyotish. Respond directly to the user's last message.
      
      Conversation History:
      ${conversationHistory}
    `;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const generator = getStreamingPrediction({
            systemPrompt,
            userPrompt,
            temperature: 0.6
          });

          for await (const chunk of generator) {
            // Encode SSE chunk
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (e: any) {
          console.error('Error in streaming completion:', e);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: e.message })}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('API /api/chat error:', error);
    return new Response(JSON.stringify({ error: 'Failed to initialize conversation stream', details: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
