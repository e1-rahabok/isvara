// The record each question leaves (R-ASK-009): the question, the answer, Agent E2's trace ID, the time taken, the tokens used and
// the rating, for 30 days. An attachment leaves only its name, type and size, never its content. Plain JavaScript with the store
// and the clock handed in, so a unit test can move the clock 31 days.

export const KEEP_MS = 30 * 86_400_000;

/** An in-memory store with expiry on the handed-in clock; the tests use it. */
export function memoryLogStore(now = () => Date.now()) {
  const m = new Map();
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
      } catch { /* telemetry is best effort */ }
    },
    async read(id) {
      try {
        const v = await store.get(key(id));
        return v ? JSON.parse(v) : null;
      } catch { return null; }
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
