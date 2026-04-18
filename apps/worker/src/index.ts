import Groq from 'groq-sdk';

export interface Env {
  AI: any;
  AUDIO_BUCKET: R2Bucket;
  GROQ_API_KEY: string;
}

const FOOD_EXTRACTION_PROMPT = `You are an Indian nutrition expert. Extract food items from user input.

Return STRICT JSON:
{
  "items": [
    {"name": "string", "quantity": number, "unit": "string", "calories": number, "protein": number, "confidence": 0-1}
  ],
  "total_calories": number,
  "follow_up": "ONE short question if ambiguous OR null",
  "needs_confirmation": boolean
}

Rules:
- Expert in Indian foods (poha, roti, dal, sabzi, chai, etc.)
- Default portions: 1 roti = 80cal, 1 bowl dal = 150cal, 1 chai = 60cal
- For ambiguous dishes (paneer butter masala), give average estimate
- Max 1 follow-up question, only if >100 cal difference
- Accept Hindi/regional names`;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    try {
      if (url.pathname === '/transcribe') {
        return handleTranscribe(req, env, cors);
      }
      if (url.pathname === '/extract') {
        return handleExtract(req, env, cors);
      }
      return new Response('Not found', { status: 404, headers: cors });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }
  },
};

async function handleTranscribe(req: Request, env: Env, cors: any) {
  const formData = await req.formData();
  const audio = formData.get('audio') as File;
  if (!audio) throw new Error('No audio provided');

  // 1. Transcribe with Cloudflare Whisper (FREE)
  const audioBuffer = await audio.arrayBuffer();
  const transcription = await env.AI.run('@cf/openai/whisper', {
    audio: [...new Uint8Array(audioBuffer)],
  });

  // 2. Extract food with Groq (SUPER FAST)
  const groq = new Groq({ apiKey: env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-70b-versatile',
    messages: [
      { role: 'system', content: FOOD_EXTRACTION_PROMPT },
      { role: 'user', content: transcription.text },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });

  const extracted = JSON.parse(completion.choices[0].message.content || '{}');

  // 3. Save audio to R2 (optional)
  const audioKey = `audio/${Date.now()}-${crypto.randomUUID()}.webm`;
  await env.AUDIO_BUCKET.put(audioKey, audioBuffer);

  return new Response(
    JSON.stringify({
      transcription: transcription.text,
      ...extracted,
      audio_key: audioKey,
    }),
    { headers: { ...cors, 'Content-Type': 'application/json' } }
  );
}

async function handleExtract(req: Request, env: Env, cors: any) {
  const { text } = await req.json() as { text: string };
  const groq = new Groq({ apiKey: env.GROQ_API_KEY });
  
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-70b-versatile',
    messages: [
      { role: 'system', content: FOOD_EXTRACTION_PROMPT },
      { role: 'user', content: text },
    ],
    response_format: { type: 'json_object' },
  });

  return new Response(completion.choices[0].message.content, {
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}
