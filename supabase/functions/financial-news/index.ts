import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

type Article = { title: string; url: string; source: string; publishedAt: string | null; category: string };
type CalendarEvent = { id: string; ts: number; time: string; currency: string; impact: string; title: string; forecast: string; previous: string; actual: string; status?: string; confidence?: string; url?: string };

function decodeXml(value: string): string {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).trim();
}
function xmlTag(block: string, tag: string): string {
  const match = block.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i"));
  return match ? decodeXml(match[1].replace(/<[^>]+>/g, "")) : "";
}
const relevance = [
  /forex|foreign exchange|currency pair|exchange rate|eur\/?usd|gbp\/?usd|usd\/?jpy|aud\/?usd|usd\/?cad|usd\/?chf|nzd\/?usd/i,
  /gold|xauusd|bullion|precious metal|silver|xagusd/i,
  /federal reserve|\bfomc\b|\becb\b|\bboe\b|\bboj\b|\bsnb\b|\brba\b|\brbnz\b|central bank|interest rate|rate decision|monetary policy|inflation|\bcpi\b|\bpce\b|\bppi\b|nonfarm|non-farm|payroll|unemployment|employment report|gdp|retail sales|pmi|bond yield|treasury yield|dollar index|\bdxy\b/i,
  /bitcoin|ethereum|crypto market|cryptocurrency|digital asset/i,
  /crude oil|\bwti\b|\bbrent\b|opec/i,
];
function categoryFor(title: string): string {
  if (/gold|xauusd|bullion|precious metal|silver|xagusd/i.test(title)) return "Gold & Metals";
  if (/bitcoin|ethereum|crypto|digital asset/i.test(title)) return "Crypto";
  if (/crude oil|\bwti\b|\bbrent\b|opec/i.test(title)) return "Commodities";
  if (/forex|foreign exchange|currency|eur\/?usd|gbp\/?usd|usd\/?jpy|exchange rate/i.test(title)) return "Forex";
  return "Macro & Central Banks";
}
async function fetchRss(query: string): Promise<Article[]> {
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en-US"); url.searchParams.set("gl", "US"); url.searchParams.set("ceid", "US:en");
  const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 101ELITE-FinancialDesk/3.0", Accept: "application/rss+xml, application/xml, text/xml" }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Google News RSS HTTP ${response.status}`);
  const xml = await response.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map(match => {
    const block = match[1]; const title = xmlTag(block, "title"); const url = xmlTag(block, "link");
    const source = xmlTag(block, "source") || "News source"; const publishedAt = xmlTag(block, "pubDate") || null;
    return title && url ? { title, url, source, publishedAt, category: categoryFor(title) } : null;
  }).filter((a): a is Article => Boolean(a) && relevance.some(pattern => pattern.test((a as Article).title)));
}
async function fetchNews(): Promise<{ articles: Article[]; errors: string[] }> {
  const queries = [
    '("forex market" OR "currency markets" OR EURUSD OR GBPUSD OR USDJPY OR "dollar index")',
    '(gold OR XAUUSD OR bullion OR "precious metals") (markets OR price OR trading OR forecast)',
    '("Federal Reserve" OR FOMC OR ECB OR "Bank of England" OR "Bank of Japan" OR "interest rate decision") (markets OR traders OR dollar)',
    '(CPI OR inflation OR PCE OR NFP OR "nonfarm payrolls" OR unemployment OR GDP OR PMI) (markets OR forex OR dollar)',
    '(bitcoin OR ethereum OR crypto market) (price OR regulation OR ETF OR trading)',
    '(crude oil OR Brent OR WTI OR OPEC) (markets OR price OR supply)',
  ];
  const results = await Promise.allSettled(queries.map(fetchRss));
  const errors = results.filter((r): r is PromiseRejectedResult => r.status === "rejected").map(r => String(r.reason));
  const articles = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  const unique = articles.filter((a, i, all) => all.findIndex(x => x.url === a.url) === i)
    .sort((a, b) => Date.parse(b.publishedAt || "") - Date.parse(a.publishedAt || ""))
    .slice(0, 80);
  return { articles: unique, errors };
}
async function fetchCalendar(): Promise<{ events: CalendarEvent[]; error: string | null; sourceUpdatedAt?: string }> {
  const url = "https://showmytrades.com/api/public/calendar/v1?impact=high,medium&days=7&format=json";
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "101ELITE-EconomicCalendar/1.0" }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Calendar provider HTTP ${response.status}`);
  const body = await response.json();
  const rows = Array.isArray(body.events) ? body.events : [];
  const events: CalendarEvent[] = rows.map((e: Record<string, unknown>) => ({
    id: String(e.id ?? `${e.ts}-${e.currency}-${e.title}`), ts: Number(e.ts ?? 0), time: String(e.time ?? ""),
    currency: String(e.currency ?? ""), impact: String(e.impact ?? "low").toLowerCase(), title: String(e.title ?? ""),
    forecast: String(e.forecast ?? ""), previous: String(e.previous ?? ""), actual: String(e.actual ?? ""),
    status: String(e.status ?? "scheduled"), confidence: String(e.confidence ?? ""),
    url: typeof e.url === "string" ? e.url : "https://showmytrades.com/",
  })).filter(e => e.title && e.ts > 0 && ["high", "medium"].includes(e.impact)).sort((a,b) => a.ts - b.ts);
  return { events, error: null, sourceUpdatedAt: typeof body.server_time === "string" ? body.server_time : undefined };
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const headers = { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=300, s-maxage=300" };
  if (req.method !== "GET") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });
  const started = Date.now();
  const [newsResult, calendarResult] = await Promise.allSettled([fetchNews(), fetchCalendar()]);
  const articles = newsResult.status === "fulfilled" ? newsResult.value.articles : [];
  const newsErrors = newsResult.status === "fulfilled" ? newsResult.value.errors : [String(newsResult.reason)];
  const calendar = calendarResult.status === "fulfilled" ? calendarResult.value.events : [];
  const calendarError = calendarResult.status === "rejected" ? String(calendarResult.reason) : null;
  const errors = [...newsErrors, ...(calendarError ? [calendarError] : [])];
  const payload = { provider: "Focused financial RSS search", calendarProvider: "ShowMyTrades Economic Calendar", fetchedAt: new Date().toISOString(), articles, calendar, calendarError, calendarUpdatedAt: calendarResult.status === "fulfilled" ? calendarResult.value.sourceUpdatedAt ?? null : null, partial: errors.length > 0, errors, attribution: { calendar: "Economic calendar by ShowMyTrades", calendarUrl: "https://showmytrades.com/" } };
  console.log(JSON.stringify({ articles: articles.length, calendar: calendar.length, errors, durationMs: Date.now() - started }));
  return new Response(JSON.stringify(payload), { headers });
});
