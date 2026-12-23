// Fungsi serverless (Vercel). Kunci API hanya ada di server, tidak pernah dikirim ke browser.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST.' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY belum dipasang di server.' });
  const prompt = req.body && req.body.prompt;
  if (typeof prompt !== 'string' || !prompt || prompt.length > 12000)
    return res.status(400).json({ error: 'Permintaan kosong atau terlalu panjang.' });
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'AI menolak permintaan: ' + ((j.error && j.error.message) || r.status) });
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'Tidak bisa menghubungi layanan AI.' });
  }
};
