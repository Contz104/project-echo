/**
 * PROJECT ECHO — Zero-Waste Resource Quota Telemetry Tracker
 *
 * IMPORTANT TRANSPARENCY RULE:
 * Client-side counters ONLY record operations initiated by the current browser session.
 * They are strictly labeled as "Estimated Session Telemetry" and NEVER represent
 * official account-wide Firebase Console billing/usage totals.
 * Official project-wide metrics must be inspected in Firebase Console -> Usage & Billing.
 */

import { FIREBASE_SPARK_LIMITS } from './divisions.js';

const DEFAULT_THRESHOLDS = Object.freeze({
  warningRatio: 0.7,  // 70% of daily Spark quota
  criticalRatio: 0.9  // 90% of daily Spark quota
});

const sessionMetrics = new Map();

function ensureBucket(projectKey) {
  if (!sessionMetrics.has(projectKey)) {
    sessionMetrics.set(projectKey, {
      projectKey,
      source: 'ESTIMATED_CLIENT_SESSION',
      reads: 0,
      writes: 0,
      deletes: 0,
      estimatedEgressBytes: 0,
      cacheHits: 0,
      lastActivityAt: null
    });
  }
  return sessionMetrics.get(projectKey);
}

export function recordRead(projectKey, docCount = 1, estimatedBytes = 0) {
  const bucket = ensureBucket(projectKey);
  bucket.reads += Math.max(0, Number(docCount) || 0);
  bucket.estimatedEgressBytes += Math.max(0, Number(estimatedBytes) || 0);
  bucket.lastActivityAt = new Date().toISOString();
}

export function recordCacheHit(projectKey) {
  const bucket = ensureBucket(projectKey);
  bucket.cacheHits += 1;
  bucket.lastActivityAt = new Date().toISOString();
}

export function recordWrite(projectKey, docCount = 1) {
  const bucket = ensureBucket(projectKey);
  bucket.writes += Math.max(0, Number(docCount) || 0);
  bucket.lastActivityAt = new Date().toISOString();
}

export function recordDelete(projectKey, docCount = 1) {
  const bucket = ensureBucket(projectKey);
  bucket.deletes += Math.max(0, Number(docCount) || 0);
  bucket.lastActivityAt = new Date().toISOString();
}

export function evaluateWarningStatus(metric, thresholds = DEFAULT_THRESHOLDS) {
  const ratios = [
    metric.reads / FIREBASE_SPARK_LIMITS.firestoreReadsPerDay,
    metric.writes / FIREBASE_SPARK_LIMITS.firestoreWritesPerDay,
    metric.deletes / FIREBASE_SPARK_LIMITS.firestoreDeletesPerDay
  ];
  const peak = Math.max(...ratios);

  if (peak >= thresholds.criticalRatio) return 'CRITICAL';
  if (peak >= thresholds.warningRatio) return 'WARNING';
  return 'HEALTHY';
}

export function getProjectTelemetry(projectKey) {
  const metric = ensureBucket(projectKey);
  return {
    ...metric,
    warningStatus: evaluateWarningStatus(metric),
    sparkLimits: FIREBASE_SPARK_LIMITS
  };
}

export function getAllSessionTelemetry() {
  const keys = ['identity', 'animus', 'brotherhood', 'eagle-vision', 'initiates', 'abstergo'];
  return keys.map((key) => getProjectTelemetry(key));
}
