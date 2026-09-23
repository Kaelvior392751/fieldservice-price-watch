const BASE_URL = "https://api.infrai.cc/v1";

type Envelope<T> = { ok: boolean; data?: T; error?: { code?: string; message?: string }; metadata?: unknown };

async function call<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const key = process.env.INFRAI_API_KEY;
  if (!key) throw new Error("INFRAI_API_KEY is required");
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const envelope = await response.json() as Envelope<T>;
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get("Retry-After") ?? "1");
      await new Promise((resolve) => setTimeout(resolve, Math.min(8000, retryAfter * 1000 * (attempt + 1))));
      continue;
    }
    if (!envelope.ok) throw new Error(envelope.error?.message ?? envelope.error?.code ?? "Infrai request rejected");
    if (response.status >= 500) throw new Error(`Infrai transport status ${response.status}`);
    return envelope.data as T;
  }
  throw new Error("Infrai request retry limit reached");
}

export type SearchHit = { title?: string; url?: string; snippet?: string };

export function searchCompetitor(query: string): Promise<SearchHit[]> {
  return call<{ results: SearchHit[] }>("/web/search", { query, max_results: 5, include_domains: [], exclude_domains: [] })
    .then((data) => data.results);
}

export function scrapeListing(url: string): Promise<{ content?: string }> {
  return call<{ content?: string }>("/web/scrape", { url, format: "text" });
}
