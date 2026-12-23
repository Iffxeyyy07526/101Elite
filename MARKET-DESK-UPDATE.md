# 101ELITE Market Desk update

## Included
- Focused financial headlines for FX, gold/metals, central banks, rates, inflation, employment, crypto and energy markets.
- Economic calendar for the next 7 days, high/medium impact, with currency, event, actual, forecast and previous.
- Calendar times rendered in Asia/Kolkata (IST), with currency/impact/search filters.
- Manual refresh, loading state, source attribution and partial-source warnings.

## Backend
Supabase Edge Function: `financial-news` (deployed version 5)
Calendar provider: ShowMyTrades public economic calendar API. Its published terms permit use inside free or paid apps with caching and source credit. Credit is included in the UI.
News: targeted Google News RSS search queries with strict market relevance filtering. This is not Forex Factory content and is not presented as such.

## Frontend
The React source was updated in `src/App.tsx` and `src/styles.css`.

## Verification note
The Edge Function deployment is confirmed active at version 5. A full local frontend build could not be completed in this environment because npm dependency installation timed out and the mounted `node_modules` directory is incomplete. After deploying the updated frontend to Vercel, open Market News and use Refresh data. Confirm the calendar provider is returning rows in the live UI.
