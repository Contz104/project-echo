/**
 * PROJECT ECHO — Zero-Waste Client Cache & Request Deduplicator
 * Reduces redundant Cloud Firestore reads and outgoing network egress.
 */

export class ZeroWasteCache {
  constructor({ defaultTtlMs = 60_000, maxEntries = 200 } = {}) {
    this.defaultTtlMs = defaultTtlMs;
    this.maxEntries = maxEntries;
    this.entries = new Map();
    this.inFlight = new Map();
  }

  get(key) {
    const record = this.entries.get(key);
    if (!record) return undefined;

    if (Date.now() > record.expiresAt) {
      this.entries.delete(key);
      return undefined;
    }

    return record.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    if (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== undefined) {
        this.entries.delete(oldestKey);
      }
    }

    this.entries.set(key, {
      value,
      expiresAt: Date.now() + ttlMs
    });
  }

  invalidate(key) {
    this.entries.delete(key);
  }

  invalidatePrefix(prefix) {
    for (const key of this.entries.keys()) {
      if (key.startsWith(prefix)) {
        this.entries.delete(key);
      }
    }
  }

  clear() {
    this.entries.clear();
    this.inFlight.clear();
  }

  /**
   * Deduplicates concurrent identical fetches and caches resolved responses.
   */
  async getOrFetch(key, fetcher, ttlMs = this.defaultTtlMs) {
    const cached = this.get(key);
    if (cached !== undefined) {
      return { data: cached, fromCache: true };
    }

    if (this.inFlight.has(key)) {
      const data = await this.inFlight.get(key);
      return { data, fromCache: true };
    }

    const promise = Promise.resolve()
      .then(fetcher)
      .then((data) => {
        this.set(key, data, ttlMs);
        this.inFlight.delete(key);
        return data;
      })
      .catch((err) => {
        this.inFlight.delete(key);
        throw err;
      });

    this.inFlight.set(key, promise);
    const data = await promise;
    return { data, fromCache: false };
  }
}

export const appCache = new ZeroWasteCache();
