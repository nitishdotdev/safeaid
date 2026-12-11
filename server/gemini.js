import { RequestError } from './http.js';

export const UNAVAILABLE = 'Analysis temporarily unavailable. This is not a medical assessment. If someone is in danger, call your local emergency number (112 in India).';

export async function generate({ instruction, parts, schema, unavailable, signal }) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !/^[a-z0-9][a-z0-9.-]{2,79}$/.test(model || '')) {
    throw new RequestError(503, unavailable);
  }
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruction }] },
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: schema, maxOutputTokens: 4096 }
      })
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new RequestError(response.status >= 500 || response.status === 429 ? 503 : 502,
        response.status === 429 ? 'AI service is busy. Try again later. If anyone is in danger, call local emergency services.' : unavailable);
    }
    const { candidates } = await response.json();
    const candidate = candidates?.[0];
    if (candidate?.finishReason !== 'STOP') throw new Error();
    const result = candidate.content?.parts?.filter((part) => !part.thought).map((part) => part.text).join('');
    return JSON.parse(result);
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(error.name === 'TimeoutError' ? 504 : 502, unavailable);
  }
}
