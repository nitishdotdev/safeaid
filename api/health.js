export default function handler(req, res) {
  return res.status(200).json({
    status: 'healthy',
    service: 'SafeAid API',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    gemini_configured: !!process.env.GEMINI_API_KEY
  });
}
