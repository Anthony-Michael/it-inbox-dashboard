# IT Inbox Dashboard

Internal ticket management dashboard for Inspired Cannabis IT support.  
Reads Gmail threads involving `itsupport@inspiredcannabis.ca` and organizes them into a lightweight ticket interface.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Auth | NextAuth.js v4 + Google OAuth |
| Database | Supabase (PostgreSQL) |
| Email | Gmail API (via Google OAuth access token) |

---

## Quick Start

### 1. Prerequisites

- Node.js 18+
- A Google Cloud project with OAuth 2.0 credentials and Gmail API enabled
- A Supabase project

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in `.env.local` with your credentials (see comments in the file).

**For quick local testing without any credentials**, set:
```
NEXT_PUBLIC_MOCK_MODE=true
```
This loads 7 realistic mock tickets so you can explore the UI immediately.

### 4. Set up the database

Run the migration in your Supabase project's SQL editor:

```
supabase/migrations/001_initial.sql
```

Or via Supabase CLI:
```bash
supabase db push
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use an existing one)
3. Enable the **Gmail API** under *APIs & Services → Library*
4. Create **OAuth 2.0 credentials** under *APIs & Services → Credentials*
   - Application type: **Web application**
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
   - For production: add your production domain
5. Copy the Client ID and Client Secret to `.env.local`

**Required OAuth scopes** (requested automatically on sign-in):
- `openid`
- `email`
- `profile`
- `https://www.googleapis.com/auth/gmail.readonly`

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth handler
│   │   ├── tickets/               # GET all, GET/PATCH by ID, notes
│   │   └── gmail/sync/            # POST to trigger Gmail sync
│   ├── dashboard/
│   │   ├── page.tsx               # Ticket list with filters
│   │   └── tickets/[id]/page.tsx  # Ticket detail
│   └── login/page.tsx             # Google sign-in
├── components/
│   ├── layout/                    # AppShell, Sidebar, Header
│   ├── tickets/                   # TicketRow, TicketTable, ThreadHistory, etc.
│   └── ui/                        # Badge, Button, Input, Select, Card…
├── hooks/
│   ├── useTickets.ts              # Ticket list + filters state
│   └── useTicket.ts               # Single ticket + notes state
├── lib/
│   ├── auth.ts                    # NextAuth config
│   ├── gmail/                     # Gmail API client + sync logic
│   ├── mock/data.ts               # Mock data for NEXT_PUBLIC_MOCK_MODE
│   ├── supabase/                  # Browser + server Supabase clients
│   └── utils.ts                   # cn(), timeAgo(), isStale(), labels…
└── types/index.ts                 # All TypeScript types
supabase/
└── migrations/001_initial.sql    # Database schema
```

---

## Data Model

```
users               – IT staff accounts (populated on first sign-in)
tickets             – One row per Gmail thread; stores ticket metadata
ticket_notes        – Internal notes attached to tickets
gmail_threads_cache – JSON snapshot of the full email thread
sync_logs           – Audit log of each Gmail sync run
```

Gmail remains the **source of truth** for raw emails. The database stores only metadata and cached thread summaries.

---

## Key Features

- **Google Sign-In** – Auth handled by NextAuth; access token is forwarded to Gmail API
- **Gmail Sync** – Fetches all threads where `itsupport@inspiredcannabis.ca` appears in `to`, `cc`, or `from`
- **Deduplication** – Uses the Gmail `threadId` as the unique key; re-syncing is always safe
- **Thread caching** – Full email thread stored in Supabase so the detail page renders without a live Gmail call
- **Ticket metadata** – Status, priority, category, assignee, and store location stored separately from Gmail
- **Internal notes** – IT team can add timestamped notes visible only in the dashboard
- **Filters** – Filter by status, priority, category, store, free-text search, unread, or stale (48h+)
- **Stale indicator** – Tickets with no activity for 48+ hours are flagged
- **Mock mode** – `NEXT_PUBLIC_MOCK_MODE=true` loads realistic local data; no credentials needed

---

## Deployment

1. Set all environment variables on your hosting platform (Vercel, Railway, etc.)
2. Add your production domain to the Google OAuth redirect URIs
3. Set `NEXTAUTH_URL` to your production URL
4. Run `npm run build && npm start`

---

## Future Improvements

- Team support with per-user assignee filtering
- Email reply from within the dashboard (Gmail send scope)
- Auto-categorization based on subject line keywords
- Webhook-based real-time sync instead of manual trigger
- Mobile-responsive layout improvements
- Supabase Realtime for live ticket updates across team members
