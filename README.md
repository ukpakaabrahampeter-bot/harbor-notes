# Harbor Notes

Harbor Notes is a lightweight, self-hosted web app for jotting down quick notes. There are no accounts, logins, or databases to set up—every note is saved directly to a local JSON file (`data/notes.json`) inside a persistent volume.


## Run from Docker Hub

Make sure you have [Docker](https://docker.com) installed, then pull and run the container directly:

```bash
docker run -d --name harbor-notes -p 3000:3000 -v harbor-notes-data:/app/data ukpaka/harbor-notes
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser to add and delete notes.

## Build & Run From Source (Git Clone)

If you cloned this repository and want to build the docker image yourself run this commands from the project folder:

```bash
docker build -t harbor-notes .
docker run -p 3000:3000 -v harbor-notes-data:/app/data harbor-notes
```

Open http://localhost:3000 in your browser to add and delete notes.

## Useful Container Commands

- Stop the app: `docker stop harbor-notes`
- Start it again: `docker start harbor-notes`
- Remove the container: `docker rm -f harbor-notes`

## Configuration & Storage

- **Ports:** The app listens on container port 3000. To use a different port on your computer (for example, 8080), change the left side of the `-p` flag: `-p 8080:3000`.
- **Persistent Data:** The `-v harbor-notes-data:/app/data` flag creates a Docker volume so your notes are saved even if you restart or delete the container. Remove that `-v` flag if you want a temporary session where notes vanish when the container stops.
- **Environment Variables:** `PORT` (Optional) — Defaults to 3000. Only change this if you also update the exposed container port.

## Run Locally Without Docker (Source Code)

If you cloned the source repository and want to run the app directly using Node.js (v20 or newer):

```bash
npm install
npm start
```

Open http://localhost:3000 in your browser. Press Ctrl+C in your terminal to stop the server.
