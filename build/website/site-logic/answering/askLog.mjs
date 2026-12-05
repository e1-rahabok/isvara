// The record each question leaves (R-ASK-009): the question, the answer, Agent E2's trace ID, the time taken, the tokens used and
// the rating, for 30 days. An attachment leaves only its name, type and size, never its content. Plain JavaScript with the store
// and the clock handed in, so a unit test can move the clock 31 days.

export const KEEP_MS = 30 * 86_400_000;
export const INDEX_MAX = 2000;
const INDEX_KEY = 'ask:index';

/** An in-memory store with expiry on the handed-in clock; the tests use it. */
export function memoryLogStore(now = () => Date.now()) {
  const m = new Map();
  const ids = [];
  return {
    async get(key) {
      const e = m.get(key);
      if (!e) return null;
      if (e.until <= now()) { m.delete(key); return null; }
      return e.value;
    },
    async set(key, value, keepMs) {
      const old = m.get(key);
      m.set(key, { value, until: (keepMs ?? (old ? old.until - now() : KEEP_MS)) + now() });
    },
    async push(id) { ids.unshift(id); ids.length = Math.min(ids.length, INDEX_MAX); },
    async ids(n) { return ids.slice(0, n); },
    async size() {
      let n = 0;
      for (const k of [...m.keys()]) if (await this.get(k)) n++;
      return n;
    },
  };
}

/** The deployment's store: Upstash Redis with a time to live, through the handed-in command function (null when none is configured). */
export function redisLogStore(redisRaw) {
  return {
    async get(key) {
      const v = await redisRaw(['GET', key]);
      return typeof v === 'string' ? v : null;
    },
    async set(key, value, keepMs) {
      await redisRaw(keepMs ? ['SET', key, value, 'PX', keepMs] : ['SET', key, value, 'KEEPTTL']);
    },
    /** The ids of the newest questions, kept in one list that expires with the records. */
    async push(id) {
      await redisRaw(['LPUSH', INDEX_KEY, id]);
      await redisRaw(['LTRIM', INDEX_KEY, 0, INDEX_MAX - 1]);
      await redisRaw(['PEXPIRE', INDEX_KEY, KEEP_MS]);
    },
    async ids(n) {
      const v = await redisRaw(['LRANGE', INDEX_KEY, 0, n - 1]);
      return Array.isArray(v) ? v.map(String) : [];
    },
  };
}

const key = (id) => `ask:q:${id}`;

/** Only the name, type and size of each attachment; the content never enters a record. */
export function attachmentMeta(list) {
  return (Array.isArray(list) ? list : []).map((a) => ({ name: String(a.name ?? '').slice(0, 120), type: String(a.type ?? a.kind ?? ''), size: Number(a.size) || 0 }));
}

export function makeAskLog(store) {
  return {
    /** Writes or replaces the record of one question. Best effort: a store failure never reaches the visitor. */
    async write(rec) {
      try {
        const old = await this.read(rec.id);
        const merged = { ...(old ?? {}), ...rec, attachments: attachmentMeta(rec.attachments ?? old?.attachments) };
        await store.set(key(rec.id), JSON.stringify(merged), old ? undefined : KEEP_MS);
        if (!old && store.push) await store.push(rec.id);
      } catch { /* telemetry is best effort */ }
    },
    async read(id) {
      try {
        const v = await store.get(key(id));
        return v ? JSON.parse(v) : null;
      } catch { return null; }
    },
    /** The newest records, newest first, with the records that expired left out (R-ASK-009: the admin digest reads this). */
    async recent(n = 2000) {
      try {
        const ids = store.ids ? await store.ids(n) : [];
        const recs = await Promise.all(ids.map((id) => this.read(id)));
        return recs.filter(Boolean);
      } catch { return []; }
    },
    /** One rating per question (the last one wins). Returns false when the record is gone. */
    async rate(id, vote) {
      if (vote !== 'up' && vote !== 'down') return false;
      const rec = await this.read(id);
      if (!rec) return false;
      await this.write({ id, rating: vote });
      return true;
    },
  };
}
