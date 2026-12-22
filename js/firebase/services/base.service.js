/**
 * PROJECT ECHO — Base Zero-Waste Firestore Service
 *
 * Every division service extends this class and binds strictly to ONE independent
 * Firebase projectKey and a whitelist of its own collections.
 *
 * Zero-Waste Guardrails:
 * - Hard pagination limit (default 20, max 50 docs per query) — never fetch full collections.
 * - Client-side TTL cache & in-flight query deduplication via appCache.
 * - Payload size guard (rejects large inline payloads/base64 images before writing).
 * - Session telemetry recorded in quota-tracker.js (clearly labeled as estimates).
 */

import { getFirebaseProject, getProjectConfigStatus } from '../firebase-registry.js';
import { appCache } from '../../core/cache.js';
import { recordRead, recordCacheHit, recordWrite, recordDelete } from '../../core/quota-tracker.js';

const MAX_PAGE_LIMIT = 50;
const DEFAULT_PAGE_LIMIT = 20;
const MAX_DOCUMENT_PAYLOAD_BYTES = 16 * 1024; // 16 KB safety cap (prevents inline image abuse)

export class BaseFirebaseService {
  constructor(projectKey, allowedCollections = []) {
    this.projectKey = projectKey;
    this.allowedCollections = new Set(allowedCollections);
  }

  getStatus() {
    return getProjectConfigStatus(this.projectKey);
  }

  assertAllowedCollection(collectionName) {
    if (!this.allowedCollections.has(collectionName)) {
      throw new Error(
        `[IsolationGuard] Collection "${collectionName}" is not permitted in Firebase project "${this.projectKey}".`
      );
    }
  }

  clampLimit(requestedLimit) {
    const num = Number(requestedLimit) || DEFAULT_PAGE_LIMIT;
    return Math.min(Math.max(1, Math.floor(num)), MAX_PAGE_LIMIT);
  }

  assertPayloadSize(data) {
    const serialized = JSON.stringify(data || {});
    const byteLength = new TextEncoder().encode(serialized).length;
    if (byteLength > MAX_DOCUMENT_PAYLOAD_BYTES) {
      throw new Error(
        `[ZeroWasteGuard] Document payload (${byteLength} bytes) exceeds ${MAX_DOCUMENT_PAYLOAD_BYTES}-byte limit. Do not store large binary/image data in Firestore.`
      );
    }
    return byteLength;
  }

  async connect() {
    return getFirebaseProject(this.projectKey);
  }

  /**
   * Cached, deduplicated paginated query helper for future phases.
   */
  async fetchPaginated(collectionName, { pageSize = DEFAULT_PAGE_LIMIT, cacheKey = null, ttlMs = 60_000, constraints = [] } = {}) {
    this.assertAllowedCollection(collectionName);
    const safeLimit = this.clampLimit(pageSize);
    const fullCacheKey = cacheKey ? `${this.projectKey}:${collectionName}:${cacheKey}` : null;

    const executeQuery = async () => {
      const { db, firestoreMod } = await this.connect();
      const colRef = firestoreMod.collection(db, collectionName);
      const q = firestoreMod.query(colRef, ...constraints, firestoreMod.limit(safeLimit));
      const snapshot = await firestoreMod.getDocs(q);

      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      const estimatedBytes = new TextEncoder().encode(JSON.stringify(items)).length;
      recordRead(this.projectKey, Math.max(1, snapshot.size), estimatedBytes);

      return {
        items,
        lastVisible: snapshot.docs[snapshot.docs.length - 1] || null,
        hasMore: snapshot.size === safeLimit
      };
    };

    if (fullCacheKey) {
      const { data, fromCache } = await appCache.getOrFetch(fullCacheKey, executeQuery, ttlMs);
      if (fromCache) recordCacheHit(this.projectKey);
      return { ...data, fromCache };
    }

    const result = await executeQuery();
    return { ...result, fromCache: false };
  }

  /**
   * Validated single-document write wrapper with cache invalidation.
   */
  async writeDocument(collectionName, docId, payload, { merge = false } = {}) {
    this.assertAllowedCollection(collectionName);
    this.assertPayloadSize(payload);

    const { db, firestoreMod } = await this.connect();
    const docRef = firestoreMod.doc(db, collectionName, docId);
    await firestoreMod.setDoc(docRef, payload, { merge });

    recordWrite(this.projectKey, 1);
    appCache.invalidatePrefix(`${this.projectKey}:${collectionName}:`);
    return { id: docId, saved: true };
  }

  /**
   * Explicit single-document deletion wrapper with cache invalidation.
   * Callers MUST present a user confirmation dialog before invoking deleteDocument.
   */
  async deleteDocument(collectionName, docId) {
    this.assertAllowedCollection(collectionName);

    const { db, firestoreMod } = await this.connect();
    const docRef = firestoreMod.doc(db, collectionName, docId);
    await firestoreMod.deleteDoc(docRef);

    recordDelete(this.projectKey, 1);
    appCache.invalidatePrefix(`${this.projectKey}:${collectionName}:`);
    return { id: docId, deleted: true };
  }
}
