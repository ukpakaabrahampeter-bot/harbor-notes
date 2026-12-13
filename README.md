# Harbor Notes

Harbor Notes is a lightweight, self-hosted web app for jotting down quick notes. It supports two storage options:

- **Local JSON storage:** Run the application independently without setting up a database. Notes are saved to `data/notes.json`.
- **PostgreSQL:** Connect the application to a PostgreSQL database for database-backed note storage.

There are no accounts or logins required.

## Link to Deployed application
Kindly click to view live: [harbor-notes](https://harbor-notes.onrender.com/)

## Run from Docker Hub

Make sure you have [Docker](https://docker.com) installed, then pull and run the container directly:

```bash
docker run -d --name harbor-notes -p 3000:3000 -v harbor-notes-data:/app/data ukpaka/harbor-notes:latest
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser to add and delete notes.

By default, the application uses local JSON storage. You do not need PostgreSQL to run the standalone container.

## Run with PostgreSQL using Docker Compose

To use PostgreSQL instead of local JSON storage, you can run Harbor Notes alongside a PostgreSQL container using Docker Compose.

Create a `compose.yaml` file:

```yaml
services:
  harbor-notes:
    image: ukpaka/harbor-notes:latest
    ports:
      - 5001:3000
    environment:
      - PGHOST=db
      - PGDATABASE=example
      - PGUSER=example
      - PGPASSWORD=example
    volumes:
      - ./data:/app/data
    container_name: my_harbor-notes
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    restart: unless-stopped
    environment:
      - POSTGRES_USER=example
      - POSTGRES_PASSWORD=example
      - POSTGRES_DB=example
    volumes:
      - ./database:/var/lib/postgresql
    container_name: db_harbor-notes
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d notes"]
      interval: 5s
      timeout: 5s
      retries: 5

  adminer:
    image: adminer
    restart: always
    environment:
      - ADMINER_DESIGN=galkaev
    ports:
      - 8080:8080
```

Start the services:

```bash
docker compose up -d
```

Open the application at **[http://localhost:5001](http://localhost:5001)**.

To access the PostgreSQL database through Adminer, open **[http://localhost:8080](http://localhost:8080)** and use:

| Field | Value |
|---|---|
| System | PostgreSQL |
| Server | db |
| Username | example |
| Password | example |
| Database | example |

### PostgreSQL Storage

The PostgreSQL database has its own persistent storage directory:

- `./database:/var/lib/postgresql` — stores PostgreSQL database files on your local machine.
- `./data:/app/data` — stores the application's local JSON data.

When PostgreSQL is configured, Harbor Notes uses the database for note persistence instead of the JSON file.

**Note:** `POSTGRES_DB` specifies the database created during PostgreSQL's initial initialization, while `PGDATABASE` specifies the database Harbor Notes connects to. Keep their values consistent.

The example credentials are for local development. Change them before using this configuration in a production environment.

## Build & Run from Source

If you cloned this repository and want to build the image yourself:

```bash
docker build -t harbor-notes .
docker run -d --name harbor-notes -p 3000:3000 -v harbor-notes-data:/app/data harbor-notes
```

### Useful Container Commands

- **Stop the app:** `docker stop harbor-notes`
- **Start it again:** `docker start harbor-notes`
- **Remove the container:** `docker rm -f harbor-notes`

For Docker Compose:

- **Stop services:** `docker compose stop`
- **Start services:** `docker compose start`
- **Remove containers:** `docker compose down`

## Configuration & Storage

- **Ports:** The application listens on port `3000`. Change the left side of `-p` to use a different port on your machine.
- **JSON Storage:** Used by default when PostgreSQL is not configured.
- **PostgreSQL:** Optional database integration configured through environment variables.
- **PGHOST:** PostgreSQL hostname. In Docker Compose, use the database service name (`db`).
- **PGPORT:** PostgreSQL port. Defaults to `5432`.
- **PGDATABASE:** Database Harbor Notes connects to.
- **PGUSER:** PostgreSQL username.
- **PGPASSWORD:** PostgreSQL password.
- **PORT:** Application port. Defaults to `3000`.

## Run Locally Without Docker (Node.js)

Requires [Node.js](https://nodejs.org) 20 or newer:

```bash
npm install
npm start
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser. Press `Ctrl+C` in your terminal to stop the server.

By default, running locally uses JSON storage. To use PostgreSQL locally, configure the PostgreSQL connection environment variables and ensure a PostgreSQL server is available.
