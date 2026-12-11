import { Timestamp, type Firestore } from 'firebase-admin/firestore';

interface DedupEntry {
  expiresAt: number;
}

const DEFAULT_TTL_MS = 15 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const FIRESTORE_DEDUP_COLLECTION = 'telegramUpdates';

export class UpdateDedupStore {
  private processed = new Map<number, DedupEntry>();
  private inFlight = new Set<number>();
  private lastCleanup = Date.now();
  private readonly ttlMs: number;

  constructor(ttlMs: number = DEFAULT_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  private cleanupExpiredMemory(now: number): void {
    if (now - this.lastCleanup < CLEANUP_INTERVAL_MS) {
      return;
    }
    this.lastCleanup = now;
    for (const [updateId, entry] of this.processed.entries()) {
      if (entry.expiresAt <= now) {
        this.processed.delete(updateId);
      }
    }
  }

  private async cleanupExpiredFirestore(db: Firestore, nowMs: number): Promise<void> {
    try {
      const expiredSnap = await db
        .collection(FIRESTORE_DEDUP_COLLECTION)
        .where('expiresAtMs', '<=', nowMs)
        .limit(20)
        .get();

      if (expiredSnap.empty) return;
      const batch = db.batch();
      for (const docSnap of expiredSnap.docs) {
        batch.delete(docSnap.ref);
      }
      await batch.commit();
    } catch {
      // Non-critical cleanup failure should never block webhook handling
    }
  }

  /**
   * Claims an update_id atomically. Uses a Firestore transaction when Admin Firestore is available,
   * and falls back to single-process atomic memory deduplication otherwise.
   */
  async tryAcquire(updateId: number, db: Firestore | null = null): Promise<boolean> {
    const now = Date.now();
    this.cleanupExpiredMemory(now);

    if (this.inFlight.has(updateId)) {
      return false;
    }

    const existing = this.processed.get(updateId);
    if (existing && existing.expiresAt > now) {
      return false;
    }

    if (db) {
      const docRef = db.collection(FIRESTORE_DEDUP_COLLECTION).doc(String(updateId));
      const acquired = await db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        if (snap.exists) {
          const data = snap.data() as { expiresAtMs?: number } | undefined;
          if (data?.expiresAtMs && data.expiresAtMs > now) {
            return false;
          }
        }
        tx.set(docRef, {
          updateId,
          status: 'processing',
          createdAt: Timestamp.fromMillis(now),
          expiresAtMs: now + this.ttlMs,
        });
        return true;
      });

      if (!acquired) {
        return false;
      }

      if (now - this.lastCleanup >= CLEANUP_INTERVAL_MS) {
        void this.cleanupExpiredFirestore(db, now);
      }
    }

    this.inFlight.add(updateId);
    return true;
  }

  async markCompleted(updateId: number, db: Firestore | null = null): Promise<void> {
    this.inFlight.delete(updateId);
    const expiresAt = Date.now() + this.ttlMs;
    this.processed.set(updateId, { expiresAt });

    if (db) {
      try {
        await db.collection(FIRESTORE_DEDUP_COLLECTION).doc(String(updateId)).update({
          status: 'completed',
          expiresAtMs: expiresAt,
        });
      } catch {
        // Already claimed for TTL window
      }
    }
  }

  async releaseOnFailure(updateId: number, db: Firestore | null = null): Promise<void> {
    this.inFlight.delete(updateId);
    if (db) {
      try {
        await db.collection(FIRESTORE_DEDUP_COLLECTION).doc(String(updateId)).delete();
      } catch {
        // Ignore cleanup errors on failure
      }
    }
  }
}
