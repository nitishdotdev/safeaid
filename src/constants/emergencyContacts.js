// Verified emergency contact configuration.
//
// Last checked: 2026-12-10.
// 112: the Government of India notified 112 as a pan-India single emergency number
// (Ministry of Home Affairs, ERSS pages: https://www.mha.gov.in/en/commoncontent/emergency-response-support-system-erss
// and PIB press releases). Rollout is state-by-state, and the number only works inside India.
//
// Campus numbers are intentionally NOT listed. No verified institutional source was
// available, and unverified numbers can send people in an emergency to the wrong line.
// See CAMPUS_CONTACT_GUIDANCE for how users find their verified campus contacts.

export const EMERGENCY_CONTACTS = [
  {
    id: 'emergency_services',
    name: 'Emergency Services (112)',
    role: 'Police, fire, ambulance and other emergency services',
    phone: '112',
    rawPhone: '112',
    badge: 'India only',
    applicability: 'Works inside India only. Outside India, use your local emergency number.',
    color: 'border-red-500/50 bg-red-950/40 text-red-200'
  }
];

export const CAMPUS_CONTACT_GUIDANCE =
  'Campus security and campus medical numbers are not listed here because they have not been verified. ' +
  'Check your student ID card, your campus official website or the official notice board, or ask your ' +
  'institution for its verified emergency contacts before you need them. Save them in your phone now.';
