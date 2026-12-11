import { isRecord, onlyKeys } from './http.js';

const TEXT_FIELDS = ['situation_summary', 'seek_help'];
export const LIST_FIELDS = ['immediate_actions', 'do_not', 'warning_signs'];
const GUIDANCE_FIELDS = [...TEXT_FIELDS, ...LIST_FIELDS];
export const URGENCIES = ['LOW', 'MODERATE', 'HIGH', 'EMERGENCY'];
const string = { type: 'STRING' };

export const GUIDANCE_SCHEMA = {
  type: 'OBJECT',
  properties: Object.fromEntries([
    ...TEXT_FIELDS.map((key) => [key, string]),
    ...LIST_FIELDS.map((key) => [key, { type: 'ARRAY', items: string }])
  ]),
  required: GUIDANCE_FIELDS
};

export const ASSESSMENT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    ...GUIDANCE_SCHEMA.properties,
    urgency: { ...string, enum: URGENCIES },
    emergency_required: { type: 'BOOLEAN' }
  },
  required: [...GUIDANCE_FIELDS, 'urgency', 'emergency_required']
};

function validText(value, limit) {
  return typeof value === 'string' && value.length <= limit && Boolean(value.trim());
}

export function validGuidance(value, assessment = false) {
  const fields = assessment ? ASSESSMENT_SCHEMA.required : GUIDANCE_FIELDS;
  return isRecord(value) && onlyKeys(value, fields)
    && TEXT_FIELDS.every((key) => validText(value[key], 1200))
    && LIST_FIELDS.every((key) => Array.isArray(value[key]) && value[key].length >= 1
      && value[key].length <= 8 && value[key].every((entry) => validText(entry, 350)))
    && (!assessment || (URGENCIES.includes(value.urgency) && typeof value.emergency_required === 'boolean'));
}
