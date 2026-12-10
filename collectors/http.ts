/** The one place collectors talk HTTP, so timeouts and retries behave the same for every source. */

// Generic on purpose: upstreams see the project, never a person.
const USER_AGENT = 'bn254-live-collector';
const TIMEOUT_MS = 20_000;
const RETRIES = 2;

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** GET a JSON body. Retries network errors, timeouts, 429 and 5xx; other 4xx fail at once. */
export async function getJson(url: string): Promise<unknown> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) {
        const body = (await res.text()).slice(0, 200).trim();
        throw new HttpError(res.status, `HTTP ${res.status}${body ? `: ${body}` : ''}`);
      }
      return await res.json();
    } catch (e) {
      const retryable = !(e instanceof HttpError) || e.status === 429 || e.status >= 500;
      if (!retryable || attempt >= RETRIES) {
        // fetch() reports network errors as a bare "fetch failed"; the cause says why.
        const { message, cause } = e as Error;
        const why = cause instanceof Error ? `${message} (${cause.message})` : message;
        throw new Error(`GET ${url} failed: ${why}`);
      }
      await new Promise((r) => setTimeout(r, 1_000 * 2 ** attempt));
    }
  }
}
