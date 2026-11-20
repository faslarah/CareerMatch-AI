# CareerMatch AI

CareerMatch AI is a full-stack career search application. Candidates can create an account, upload a text-based PDF resume, review the extracted profile, search job listings semantically, and chat with a career assistant. Match scores are relevance estimates based on semantic similarity and listed skill overlap; they are not hiring probabilities.

## Project layout

```text
backend/
  config/       Django settings, root URLs, WSGI
  accounts/     registration, JWT-authenticated profiles
  resumes/      PDF validation, extraction, profile updates
  jobs/         job API, admin, development seed command
  matching/     embeddings, vector retrieval, ranking
  assistant/    conversation history and LLM tool calling
frontend/
  src/
    components/ shared navigation and job cards
    pages/      landing, auth, dashboard, resume, jobs, chat, profile
    services/   Axios client and JWT refresh
docker-compose.yml
render.yaml
```

## Local setup (Docker Compose)

Prerequisites: Docker Desktop with Compose, and a copy of the environment template.

```sh
cp .env.example .env
```

Set a unique `DJANGO_SECRET_KEY` and `POSTGRES_PASSWORD` in `.env`, then run:

```sh
docker compose up --build
```

Compose starts PostgreSQL with pgvector, applies Django migrations, inserts sample jobs, and starts the web app. Open <http://localhost:5173>. The API is at <http://localhost:8000/api>. Create a candidate account from the landing page. Django admin is available at `/admin/`; create an admin user with:

```sh
docker compose exec api python manage.py createsuperuser
```

To add job listings, sign in as a Django staff user in the web interface or use Django admin. The API also supports authenticated `POST /api/jobs/` for staff users.

To stop the stack, use `docker compose down`. Add `-v` only when intentionally removing the local database and uploaded-resume volumes.

## Without Docker

The backend expects PostgreSQL 16 with the pgvector extension. Install the packages in `backend/requirements.txt`, set the environment variables from `.env.example` (use a PostgreSQL `DATABASE_URL`), then run:

```sh
cd backend
python manage.py migrate
python manage.py seed_jobs
python manage.py runserver
```

In another terminal:

```sh
cd frontend
npm install
npm run dev
```

For frontend/API separation, set `VITE_API_URL` to the API root URL, including `/api`. Set `CORS_ALLOWED_ORIGINS` to the frontend origin.

## AI behavior

- Embeddings use `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions), stored in PostgreSQL `vector` columns and retrieved with cosine distance. The model is loaded lazily; its first use may download model weights.
- If the model or its weights are unavailable, the backend logs a warning and uses a deterministic local lexical-vector fallback. The response includes a `search_mode` so consumers can identify the retrieval method.
- Set `OPENAI_API_KEY` to enable assistant tool calling. `LLM_MODEL` defaults to `gpt-4o-mini`; `LLM_BASE_URL` can target a compatible API endpoint. With no key, the assistant explicitly enters a local job-search/recommendation fallback.
- Resume extraction handles text-based PDFs. Scanned/image-only PDFs need OCR and are rejected with a user-facing explanation rather than silently treated as empty.

## API outline

- `POST /api/accounts/register/`
- `POST /api/auth/token/`, `POST /api/auth/token/refresh/`
- `GET/PATCH /api/accounts/profile/`
- `GET/POST /api/resumes/`, `GET/DELETE /api/resumes/{id}/`
- `GET/POST /api/jobs/`, `GET /api/jobs/{id}/`, `GET /api/jobs/search/?q=...`
- `GET /api/matching/search/?q=...&page=1&page_size=12`
- `GET /api/matching/recommendations/`
- `GET /api/matching/recent-searches/`
- `GET /api/assistant/conversations/`, `POST /api/assistant/chat/`
- `GET /api/health/`

The job list and semantic-search endpoints support location, experience-level, and employment-type filters. Job creation is restricted to staff accounts. Candidate-owned resume and conversation endpoints are scoped to the authenticated user.

## Tests

With backend dependencies and PostgreSQL available:

```sh
cd backend
DJANGO_SECRET_KEY=local-test-key DATABASE_URL=sqlite:////tmp/careermatch-tests.sqlite3 python manage.py test
```

Frontend production build:

```sh
cd frontend
npm ci
npm run build
```

## Deployment

`render.yaml` provisions a Render PostgreSQL database and API service, and builds the React app as a static site. Set `DJANGO_ALLOWED_HOSTS` to the API hostname, configure `CORS_ALLOWED_ORIGINS` to the deployed frontend origin, and set the static site's `VITE_API_URL` to the deployed API URL plus `/api`. Configure `OPENAI_API_KEY` only when enabling hosted LLM responses. The Render API service includes a persistent disk for uploaded resumes.
