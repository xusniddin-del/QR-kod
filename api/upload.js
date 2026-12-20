const { put } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Faqat POST' });
  if (!process.env.UPLOAD_KEY || req.headers['x-key'] !== process.env.UPLOAD_KEY) {
    return res.status(401).json({ error: 'Parol noto‘g‘ri' });
  }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 4400000) return res.status(413).json({ error: 'Fayl 4 MB dan katta' });
    chunks.push(c);
  }
  const buf = Buffer.concat(chunks);
  if (buf.subarray(0, 5).toString() !== '%PDF-') {
    return res.status(400).json({ error: 'Faqat PDF fayl yuklash mumkin' });
  }
  let name = 'fayl.pdf';
  try {
    name = decodeURIComponent(req.headers['x-name'] || name);
  } catch (e) {}
  name = name.replace(/[^\w.\- ]+/g, '_').replace(/\.pdf$/i, '') + '.pdf';
  try {
    const blob = await put('pdf/' + name, buf, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'application/pdf',
    });
    return res.status(200).json({ url: blob.url });
  } catch (e) {
    return res.status(500).json({ error: 'Saqlashda xatolik. Blob ombori ulanganini tekshiring.' });
  }
};
