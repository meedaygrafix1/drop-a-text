# Drop a Note ✦

Anyone can claim a page at `yoursite.com/handle`. Friends write them a sticky note, and the owner reads every note in a private inbox.

Built with Next.js 15, Supabase (Auth + Postgres) and Motion.

## Setup

### 1. Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste in [`supabase/schema.sql`](supabase/schema.sql) and run it.
3. Go to **Authentication → URL Configuration**:
   - **Site URL**: your live address, e.g. `https://dropanote.vercel.app`
   - **Redirect URLs**: add `https://dropanote.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`
4. Optional: to let people in without confirming their email first, turn off **Authentication → Providers → Email → Confirm email**.

### 2. Environment
Copy `.env.example` to `.env.local` and fill it in from **Project Settings → API**:

| Variable | What |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` public key |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key. **Server only.** Never commit it. |

### 3. Run
```bash
npm install
npm run dev
```

### 4. Deploy (Vercel)
Import the repo, add the same three env vars, deploy. Then update the Supabase Site URL and redirect URLs to the live domain.

## How it works
- `/` is the product landing page. `/signup` → email confirmation → `/onboarding`, where you pick your name and your link.
- `/[handle]` is your public page. Visitors write a note and send it. No account needed.
- `/inbox` is private: every note, newest first. `/settings` edits your page.
- Row Level Security means each person can only read, update or delete their own notes and profile. New notes are inserted by the server with the service role key.
# drop-a-text
# drop-a-text
