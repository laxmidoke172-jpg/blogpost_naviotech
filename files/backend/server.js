// server.js — Express REST API for Blog App

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const pool    = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ─────────────────────────────────────────
app.use(cors());
app.use(express.json());

// 🔥 Serve frontend files
app.use(express.static(path.join(__dirname, 'public')));

// ─── Home Route (FIX for "Cannot GET /") ────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Routes ────────────────────────────────────────────

// GET all posts
app.get('/posts', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, content, created_at FROM posts ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch posts.' });
  }
});

// CREATE post
app.post('/posts', async (req, res) => {
  const { title, content } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: 'Title required' });
  if (!content?.trim()) return res.status(400).json({ error: 'Content required' });

  try {
    const [result] = await pool.query(
      'INSERT INTO posts (title, content) VALUES (?, ?)',
      [title.trim(), content.trim()]
    );

    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create post.' });
  }
});

// UPDATE post
app.put('/posts/:id', async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: 'Title required' });
  if (!content?.trim()) return res.status(400).json({ error: 'Content required' });

  try {
    const [result] = await pool.query(
      'UPDATE posts SET title=?, content=? WHERE id=?',
      [title.trim(), content.trim(), id]
    );

    if (!result.affectedRows)
      return res.status(404).json({ error: 'Post not found' });

    const [rows] = await pool.query('SELECT * FROM posts WHERE id=?', [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update post.' });
  }
});

// DELETE post
app.delete('/posts/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM posts WHERE id=?', [id]);

    if (!result.affectedRows)
      return res.status(404).json({ error: 'Post not found' });

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete post.' });
  }
});

// ─── Start Server ───────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running: http://localhost:${PORT}`);
});