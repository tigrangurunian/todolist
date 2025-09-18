import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Initialize database
const db = new Database(path.join(dataDir, 'todos.sqlite'));
db.pragma('journal_mode = WAL');

// Create table if it doesn't exist
const createTableSQL = `
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;
db.exec(createTableSQL);

// Prepare queries
const qList = db.prepare('SELECT id, text, completed, created_at FROM todos ORDER BY id DESC');
const qInsert = db.prepare('INSERT INTO todos (text, completed) VALUES (?, 0)');
const qGet = db.prepare('SELECT id, text, completed, created_at FROM todos WHERE id = ?');
const qUpdate = db.prepare('UPDATE todos SET text = COALESCE(?, text), completed = COALESCE(?, completed) WHERE id = ?');
const qDelete = db.prepare('DELETE FROM todos WHERE id = ?');

const app = express();

app.use(express.json());

// Serve static frontend from project root
app.use(express.static(__dirname));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API routes
app.get('/api/todos', (req, res) => {
  const rows = qList.all().map(r => ({ ...r, completed: Boolean(r.completed) }));
  res.json(rows);
});

app.post('/api/todos', (req, res) => {
  const { text } = req.body || {};
  if (!text || String(text).trim().length === 0) {
    return res.status(400).json({ error: 'text is required' });
  }
  const info = qInsert.run(String(text).trim());
  const created = qGet.get(info.lastInsertRowid);
  created.completed = Boolean(created.completed);
  res.status(201).json(created);
});

app.patch('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'invalid id' });
  const { text, completed } = req.body || {};

  const newText = typeof text === 'string' ? text : null;
  let newCompleted = null;
  if (typeof completed === 'boolean') newCompleted = completed ? 1 : 0;

  const result = qUpdate.run(newText, newCompleted, id);
  if (result.changes === 0) return res.status(404).json({ error: 'not found' });
  const updated = qGet.get(id);
  updated.completed = Boolean(updated.completed);
  res.json(updated);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'invalid id' });
  const result = qDelete.run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'not found' });
  res.status(204).send();
});

// SPA fallback to index.html if needed
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
