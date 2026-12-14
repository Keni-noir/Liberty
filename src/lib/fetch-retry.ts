export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  attempts = 3
): Promise<Response> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, init);
      // Success, or an error that retrying can't fix (wrong key, rate limit)
      if (res.status < 500) return res;
      lastError = new Error(`status ${res.status}`);
    } catch (err) {
      lastError = err; // the connection itself failed
    }
    if (i < attempts - 1) {
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastError;
}