import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// Shown to users whenever a live AI assessment cannot be produced. Never includes server details.
const SERVICE_UNAVAILABLE_MESSAGE =
  'SafeAid could not produce an AI assessment right now. This is not a medical assessment. ' +
  'If someone is in danger, call emergency services now: 112 in India, or your campus emergency number.';

const SYSTEM_INSTRUCTION = `You are SafeAid, an emergency first-aid and safety companion for campus environments.
Your goal is to provide immediate, structured, step-by-step first-aid and safety guidance based on the user's situation description and optional image.

NON-NEGOTIABLE SAFETY DIRECTIVES:
1. NON-DIAGNOSTIC: This is NOT a diagnostic tool. NEVER claim or imply a definitive medical diagnosis.
2. NO INVENTED FACTS: Never invent patient-specific medical history, symptoms, or background.
3. PROHIBITED ADVICE: Never recommend invasive procedures (e.g. cutting, popping blisters, setting bones) and NEVER prescribe medications or specific dosages.
4. LIFE-THREATENING EMERGENCIES: For severe bleeding, unconsciousness, head trauma, severe burns, anaphylaxis, cardiac arrest, or dangerous chemical exposure, set urgency to "EMERGENCY" or "HIGH", and set emergency_required to true.
5. IMAGE EVIDENCE LIMITATION: Treat any provided image as limited visual evidence only. If details are ambiguous or low resolution, explicitly state uncertainty in situation_summary or seek_help.
6. WHAT NOT TO DO: Explicitly provide dangerous practices to avoid in the "do_not" array.
7. STRUCTURED OUTPUT: Return strictly valid JSON adhering precisely to the required schema.`;

const RESPONSE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    urgency: {
      type: SchemaType.STRING,
      enum: ['LOW', 'MODERATE', 'HIGH', 'EMERGENCY'],
      description: 'The evaluated urgency of the situation.'
    },
    situation_summary: {
      type: SchemaType.STRING,
      description: 'A 1-2 sentence non-diagnostic summary of the incident or hazard.'
    },
    immediate_actions: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Prioritized step-by-step immediate first-aid instructions starting with imperative action verbs.'
    },
    do_not: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Critical actions, treatments, or mistakes to strictly avoid.'
    },
    warning_signs: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Red flag symptoms indicating the situation is worsening.'
    },
    seek_help: {
      type: SchemaType.STRING,
      description: 'Clear guidance on when, where, and how to seek professional campus health or emergency help.'
    },
    emergency_required: {
      type: SchemaType.BOOLEAN,
      description: 'True if immediate emergency dispatch / ambulance (112) or campus security response is required.'
    }
  },
  required: [
    'urgency',
    'situation_summary',
    'immediate_actions',
    'do_not',
    'warning_signs',
    'seek_help',
    'emergency_required'
  ]
};

export default async function handler(req, res) {
  // Enforce POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const { description, category, imageBase64, imageMimeType } = req.body || {};

    const cleanDesc = (description || '').trim();
    const cleanCat = (category || '').trim();

    // Input validation
    if (!cleanDesc && !cleanCat && !imageBase64) {
      return res.status(400).json({
        error: 'Please describe the incident, select a category, or upload an image.'
      });
    }

    if (cleanDesc.length > 1500) {
      return res.status(400).json({
        error: 'Description exceeds maximum allowed length of 1500 characters.'
      });
    }

    // Process & validate image payload (if attached)
    let validatedImagePart = null;
    if (imageBase64 && imageMimeType) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
      if (!allowedTypes.includes(imageMimeType)) {
        return res.status(400).json({
          error: 'Invalid image format. Supported formats: JPG, JPEG, PNG, WEBP.'
        });
      }

      const rawBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
      // Approximate decoded size: each 4 base64 characters encode 3 bytes
      const approxBytes = Math.floor((rawBase64.length * 3) / 4);
      if (approxBytes > MAX_IMAGE_BYTES) {
        return res.status(400).json({
          error: 'Uploaded image exceeds the maximum size of 4 MB.'
        });
      }

      validatedImagePart = {
        inlineData: {
          data: rawBase64,
          mimeType: imageMimeType
        }
      };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Log details server-side only; never expose configuration names to users.
      console.error('SafeAid configuration error: GEMINI_API_KEY is not set.');
      return res.status(503).json({ error: SERVICE_UNAVAILABLE_MESSAGE });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.2
      }
    });

    const parts = [];
    let promptText = `Campus Emergency Assessment Request:\n`;
    if (cleanCat) promptText += `Incident Category: ${cleanCat}\n`;
    if (cleanDesc) promptText += `Situation Details: ${cleanDesc}\n`;

    if (validatedImagePart) {
      parts.push(validatedImagePart);
      promptText += `\n[Image attached. Analyze visual evidence with medical safety caution. Acknowledge visual limitations.]`;
    }

    parts.push(promptText);

    // Invoke Gemini multimodal model
    const response = await model.generateContent(parts);
    const responseText = response.response.text();

    if (!responseText) {
      throw new Error('Gemini returned an empty response.');
    }

    const parsedData = JSON.parse(responseText);

    // Validate structure
    if (!parsedData.urgency || !Array.isArray(parsedData.immediate_actions)) {
      throw new Error('Invalid response structure received from model.');
    }

    return res.status(200).json({
      success: true,
      data: parsedData
    });

  } catch (err) {
    console.error('SafeAid API processing error:', err.message || err);
    return res.status(503).json({ error: SERVICE_UNAVAILABLE_MESSAGE });
  }
}
