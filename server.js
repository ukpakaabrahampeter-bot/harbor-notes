
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "notes.json");
const MAX_LENGTH = 500;

// PostgreSQL is optional.
// If PGHOST is absent, the application uses JSON storage.
const USE_DATABASE = Boolean(process.env.PGHOST);

let pool;

if (USE_DATABASE) {
  const { Pool } = require("pg");

  pool = new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT) || 5432,
    database: process.env.PGDATABASE || "harbor_notes",
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
  });
}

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

async function initializeDatabase() {
  if (!USE_DATABASE) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id UUID PRIMARY KEY,
      text VARCHAR(500) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL
    )
  `);
}

const app = express();

app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/notes", async (_req, res) => {
  try {
    if (USE_DATABASE) {
      const result = await pool.query(
        "SELECT id, text, created_at FROM notes ORDER BY created_at DESC"
      );

      const notes = result.rows.map((row) => ({
        id: row.id,
        text: row.text,
        createdAt: new Date(row.created_at).toISOString(),
      }));

      return res.json(notes);
    }

    const notes = readNotes().sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt)
    );

    res.json(notes);
  } catch (err) {
    console.error("Failed to retrieve notes:", err);
    res.status(500).json({ error: "Failed to retrieve notes." });
  }
});

app.post("/api/notes", async (req, res) => {
  const text =
    typeof req.body?.text === "string" ? req.body.text.trim() : "";

  if (!text) {
    res.status(400).json({ error: "Write a note before saving." });
    return;
  }

  if (text.length > MAX_LENGTH) {
    res.status(400).json({
      error: `Keep notes to ${MAX_LENGTH} characters.`,
    });
    return;
  }

  const note = {
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  };

  try {
    if (USE_DATABASE) {
      await pool.query(
        "INSERT INTO notes (id, text, created_at) VALUES ($1, $2, $3)",
        [note.id, note.text, note.createdAt]
      );
    } else {
      const notes = readNotes();
      notes.push(note);
      writeNotes(notes);
    }

    res.status(201).json(note);
  } catch (err) {
    console.error("Failed to save note:", err);
    res.status(500).json({ error: "Failed to save note." });
  }
});

app.delete("/api/notes/:id", async (req, res) => {
  try {
    if (USE_DATABASE) {
      const result = await pool.query(
        "DELETE FROM notes WHERE id = $1",
        [req.params.id]
      );

      if (result.rowCount === 0) {
        res.status(404).json({ error: "Note not found." });
        return;
      }
    } else {
      const notes = readNotes();
      const next = notes.filter((note) => note.id !== req.params.id);

      if (next.length === notes.length) {
        res.status(404).json({ error: "Note not found." });
        return;
      }

      writeNotes(next);
    }

    res.status(204).end();
  } catch (err) {
    console.error("Failed to delete note:", err);
    res.status(500).json({ error: "Failed to delete note." });
  }
});

async function startServer() {
  try {
    await initializeDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Harbor Notes listening on http://localhost:${PORT}`
      );
      console.log(
        `Storage mode: ${USE_DATABASE ? "PostgreSQL" : "JSON"}`
      );
    });
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  }
}

startServer();
