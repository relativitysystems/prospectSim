# prospectSim — AI Investor Prospect Agent

An AI-powered tool that ingests investor call transcripts, analyzes them with OpenAI, and extracts structured insights: questions, objections, buying signals, risk concerns, and an interest score.

---

## Stack

- **Node.js + Express** — HTTP server
- **Inngest** — background job processing
- **Supabase** — PostgreSQL database
- **OpenAI** — transcript analysis (gpt-4o-mini)

---

## Project Structure

```
prospectSim/
├── server.js                        # Express app entry point
├── .env.example                     # Environment variable template
├── inngest/
│   ├── client.js                    # Inngest client
│   └── functions.js                 # Background function: process transcript
├── services/
│   ├── supabase.js                  # Supabase client + DB helpers
│   └── openai.js                    # OpenAI client + analyzeTranscript()
├── routes/
│   ├── health.js                    # GET /health
│   └── transcripts.js               # POST /transcripts, GET /transcripts/:id
└── prompts/
    └── transcriptAnalysisPrompt.js  # AI prompt builder
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in your values in `.env`:

| Variable | Where to get it |
|---|---|
| `SUPABASE_URL` | Supabase project settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings → API |
| `OPENAI_API_KEY` | platform.openai.com |
| `INNGEST_EVENT_KEY` | Inngest dashboard → Event keys |
| `INNGEST_SIGNING_KEY` | Inngest dashboard → Signing keys |
| `INNGEST_DEV` | Set to `1` for local development — disables signature verification so you don't need real Inngest keys |

### 3. Create Supabase tables

Run the SQL below in your Supabase SQL editor (Database → SQL Editor).

### 4. Start the server

```bash
npm run dev
```

`dev` uses `--watch` so the server restarts automatically when you save a file. Use `npm start` if you want to run without auto-restart.

### 5. Start the Inngest Dev Server (local development)

In a second terminal:

```bash
npm run inngest
```

This lets Inngest pick up and run background functions locally.

---

## Supabase SQL Schema

```sql
-- Stores the raw investor call transcripts
CREATE TABLE transcripts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  call_date   DATE,
  source      TEXT,
  raw_text    TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Stores the AI-generated analysis for each transcript
CREATE TABLE transcript_analyses (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transcript_id       UUID NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
  summary             TEXT,
  investor_questions  JSONB,
  objections          JSONB,
  buying_signals      JSONB,
  risk_concerns       JSONB,
  interest_score      INTEGER CHECK (interest_score BETWEEN 1 AND 10),
  created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX ON transcript_analyses (transcript_id);
```

---

## Testing

A sample transcript is included to verify the full pipeline works after setup:

```bash
node testTranscript.js
```

This sends a fake investor call through `POST /transcripts`. You should see a `201` response with a `transcript_id`, then watch the `process-transcript` function run in the Inngest dashboard at [http://localhost:8288](http://localhost:8288).

---

## API Reference

### `GET /health`

Returns server status.

**Response**
```json
{ "status": "ok", "timestamp": "2026-05-31T00:00:00.000Z" }
```

---

### `POST /transcripts`

Ingests a new investor call transcript and queues it for AI analysis.

**Request body**
```json
{
  "title": "Series A Call — Sequoia",
  "call_date": "2026-05-30",
  "source": "Zoom recording",
  "raw_text": "Investor: Tell me about your GTM strategy..."
}
```

| Field | Required | Description |
|---|---|---|
| `raw_text` | Yes | Full transcript text |
| `title` | Yes | Name for this call |
| `call_date` | No | ISO date string (YYYY-MM-DD) |
| `source` | No | Where the transcript came from |

**Response**
```json
{
  "message": "Transcript saved. Analysis queued.",
  "transcript_id": "uuid-here"
}
```

---

### `GET /transcripts/:id`

Fetches a transcript and its analysis (once processing completes).

**Response**
```json
{
  "id": "uuid",
  "title": "Series A Call — Sequoia",
  "raw_text": "...",
  "transcript_analyses": [
    {
      "summary": "...",
      "investor_questions": ["..."],
      "objections": ["..."],
      "buying_signals": ["..."],
      "risk_concerns": ["..."],
      "interest_score": 7
    }
  ]
}
```

---

## How It Works

1. Client sends a `POST /transcripts` with transcript text.
2. Server saves it to the `transcripts` table in Supabase.
3. Server fires an Inngest event: `transcript/created`.
4. Inngest picks up the event and runs the `process-transcript` function:
   - Fetches raw text from Supabase.
   - Sends it to OpenAI with a structured prompt.
   - Parses the JSON response.
   - Saves the analysis to the `transcript_analyses` table.
5. Analysis is available via `GET /transcripts/:id`.
