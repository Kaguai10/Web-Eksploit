const express = require('express');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));

const posts = {};

app.post('/api/post', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Missing fields' });
  const id = uuidv4();
  posts[id] = { id, title, content };
  res.json({ id });
});

app.get('/api/post/:id', (req, res) => {
  const post = posts[req.params.id];
  if (!post) return res.status(404).json({ error: 'Not found' });
  res.json(post);
});

app.post('/api/report/:id', async (req, res) => {
  const post = posts[req.params.id];
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const botUrl = process.env.BOT_URL || 'http://bot:4000';
  try {
    const r = await fetch(`${botUrl}/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: req.params.id }),
    });
    const data = await r.json();
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Bot unreachable' });
  }
});

app.listen(5000, () => console.log('Backend on :5000'));
