const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "notes.json");
const MAX_LENGTH = 500;

function readNotes() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

function writeNotes(notes) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
}

const app = express();
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/notes", (_req, res) => {
  const notes = readNotes().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(notes);
});

app.post("/api/notes", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    res.status(400).json({ error: "Write a note before saving." });
    return;
  }
  if (text.length > MAX_LENGTH) {
    res.status(400).json({ error: `Keep notes to ${MAX_LENGTH} characters.` });
    return;
  }

  const note = {
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  };
  const notes = readNotes();
  notes.push(note);
  writeNotes(notes);
  res.status(201).json(note);
});

app.delete("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const next = notes.filter((note) => note.id !== req.params.id);
  if (next.length === notes.length) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  writeNotes(next);
  res.status(204).end();
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Harbor Notes listening on http://localhost:${PORT}`);
});
