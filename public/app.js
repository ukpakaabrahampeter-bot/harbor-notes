const form = document.querySelector("#note-form");
const text = document.querySelector("#note-text");
const count = document.querySelector("#count");
const error = document.querySelector("#form-error");
const list = document.querySelector("#notes");
const empty = document.querySelector("#empty");

function showError(message) {
  error.textContent = message;
  error.hidden = !message;
}

function formatWhen(iso) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function render(notes) {
  list.replaceChildren();
  empty.hidden = notes.length > 0;
  for (const note of notes) {
    const item = document.createElement("li");
    item.className = "note";

    const body = document.createElement("div");
    const paragraph = document.createElement("p");
    paragraph.textContent = note.text;
    const time = document.createElement("time");
    time.dateTime = note.createdAt;
    time.textContent = formatWhen(note.createdAt);
    body.append(paragraph, time);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeNote(note.id));

    item.append(body, remove);
    list.append(item);
  }
}

async function loadNotes() {
  const response = await fetch("/api/notes");
  if (!response.ok) throw new Error("Could not load notes.");
  render(await response.json());
}

async function removeNote(id) {
  const response = await fetch(`/api/notes/${id}`, { method: "DELETE" });
  if (!response.ok) {
    showError("Could not delete that note.");
    return;
  }
  await loadNotes();
}

text.addEventListener("input", () => {
  count.textContent = `${text.value.length} / 500`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("");
  const response = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: text.value }),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    showError(payload.error || "Could not save that note.");
    return;
  }
  text.value = "";
  count.textContent = "0 / 500";
  await loadNotes();
});

loadNotes().catch(() => showError("Could not load notes."));
