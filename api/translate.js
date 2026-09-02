import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const TRANSLATION_INSTRUCTION = `You are a professional emergency medical and safety translator for SafeAid.
Your mission is to translate structured emergency first-aid protocols into the requested target language with clinical accuracy and cultural clarity.

CRITICAL TRANSLATION DIRECTIVES:
1. STRICT PRESERVATION: Do NOT change the urgency level, do NOT omit or soften any safety warnings or prohibitions, and do NOT invent or add any new medical procedures or medications.
2. NATURAL & CLEAR: Use natural, easy-to-understand language suitable for emergency situations under stress.
3. PRESERVE STRUCTURE: Return strictly valid JSON containing the exact translated fields matching the schema.`;

const TRANSLATION_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    situation_summary: {
      type: SchemaType.STRING,
      description: 'Translated situation summary.'
    },
    immediate_actions: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Translated step-by-step immediate first aid instructions.'
    },
    do_not: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Translated critical prohibitions to strictly avoid.'
    },
    warning_signs: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Translated warning signs / red flags.'
    },
    seek_help: {
      type: SchemaType.STRING,
      description: 'Translated professional help instructions.'
    }
  },
  required: [
    'situation_summary',
    'immediate_actions',
    'do_not',
    'warning_signs',
    'seek_help'
  ]
};

const LANGUAGE_NAMES = {
  hi: 'Hindi (हिन्दी)',
  bn: 'Bengali (বাংলা)',
  ta: 'Tamil (தமிழ்)',
  en: 'English'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const { guidance, targetLanguage } = req.body || {};

    if (!guidance || !targetLanguage) {
      return res.status(400).json({ error: 'Guidance payload and targetLanguage are required.' });
    }

    const langName = LANGUAGE_NAMES[targetLanguage];
    if (!langName) {
      return res.status(400).json({ error: `Unsupported target language: ${targetLanguage}. Supported: en, hi, bn, ta.` });
    }

    // If target is English and we already have English guidance, return it directly
    if (targetLanguage === 'en') {
      return res.status(200).json({
        success: true,
        data: {
          situation_summary: guidance.situation_summary,
          immediate_actions: guidance.immediate_actions,
          do_not: guidance.do_not,
          warning_signs: guidance.warning_signs,
          seek_help: guidance.seek_help
        }
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY environment variable is not configured on the server.'
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: TRANSLATION_INSTRUCTION,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: TRANSLATION_SCHEMA,
        temperature: 0.1
      }
    });

    const prompt = `Translate the following emergency safety guidance into ${langName}.
Keep all meaning, warnings, and imperative action steps identical.

Source Guidance to Translate:
${JSON.stringify({
  situation_summary: guidance.situation_summary,
  immediate_actions: guidance.immediate_actions,
  do_not: guidance.do_not,
  warning_signs: guidance.warning_signs,
  seek_help: guidance.seek_help
}, null, 2)}`;

    const response = await model.generateContent(prompt);
    const responseText = response.response.text();

    if (!responseText) {
      throw new Error('Gemini returned an empty translation response.');
    }

    const translatedData = JSON.parse(responseText);

    return res.status(200).json({
      success: true,
      data: translatedData
    });

  } catch (err) {
    console.error('Translation error:', err.message || err);
    return res.status(500).json({
      error: 'Unable to translate emergency guidance at this moment.',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}
