require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Resend } = require('resend');
const { buildEmailHTML } = require('./emailTemplate');
const { BLOCK_DEFS } = require('./templates');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

/** GET /api/blocks — Returns all block definitions */
app.get('/api/blocks', (req, res) => {
  res.json({ success: true, blocks: BLOCK_DEFS });
});

/** POST /api/send — Send email */
app.post('/api/send', async (req, res) => {
  try {
    if (!process.env.RESEND_API_KEY) {
      return res.status(500).json({ success: false, error: 'RESEND_API_KEY is not set.' });
    }
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { to, subject, body, letterhead, activeBlocks } = req.body;
    if (!to || !subject || !body) return res.status(400).json({ success: false, error: 'Missing: to, subject, body' });
    if (!letterhead?.senderName || !letterhead?.senderEmail) return res.status(400).json({ success: false, error: 'Set name and email in settings' });

    const html = buildEmailHTML({ body, letterhead, activeBlocks });
    const { data, error } = await resend.emails.send({
      from: `${letterhead.senderName} <${letterhead.senderEmail}>`,
      to: [to], subject, html,
    });
    if (error) return res.status(500).json({ success: false, error: error.message });
    console.log(`✓ Email sent to ${to} (ID: ${data.id})`);
    return res.json({ success: true, id: data.id });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/** POST /api/preview — Returns rendered HTML for preview iframe */
app.post('/api/preview', (req, res) => {
  try {
    const { body, letterhead, activeBlocks } = req.body;
    const html = buildEmailHTML({ body: body || '', letterhead: letterhead || {}, activeBlocks });
    return res.json({ success: true, html });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Preview render failed' });
  }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`\n  ✉  Letterhead Mailer running at http://localhost:${PORT}\n`));
