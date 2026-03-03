# Stock Notifier

Track stock prices and get alerts for all-time highs and day lows during market hours.

## Features

- Add and remove stock symbols
- Real-time price updates (polls every 60 seconds during market hours)
- Alerts when a stock hits a new all-time high or day's new low
- Customizable alert sounds (URL or built-in beep)
- Login with demo account
- Optional Supabase persistence for watchlist and alert settings

## Quick Start

1. Install dependencies: `npm install`
2. Add `.env.local` with:
   ```
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=any-random-string-for-dev
   ```
3. Run: `npm run dev`
4. Open http://localhost:3000 and sign in with **demo@test.com** / **demo123**

## Optional: Real Stock Data

Add `ALPHA_VANTAGE_API_KEY` to `.env.local` (free key at [alphavantage.co](https://www.alphavantage.co/support/#api-key)). Without it, demo prices are shown.

## Optional: Supabase

To persist your watchlist and alert settings across devices:

1. Create a [Supabase](https://supabase.com) project
2. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor
3. Add to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

## Custom Alert Sounds

Use the "Alert sounds" link to set URLs for custom sounds. Leave empty to use the built-in beep.
