/**
 * Get current time in milliseconds
 * Supports deterministic time for testing via x-test-now-ms header
 * @param {Headers} headers - Request headers
 * @returns {number} Current time in milliseconds
 */
export function getCurrentTime(headers) {
  const testMode = process.env.TEST_MODE === "1";

  if (testMode && headers) {
    const testNowMs = headers.get("x-test-now-ms");
    if (testNowMs) {
      const testTime = parseInt(testNowMs, 10);
      if (!isNaN(testTime)) {
        return testTime;
      }
    }
  }

  return Date.now();
}

/**
 * Calculate expiration date
 * @param {number} currentTime - Current time in milliseconds
 * @param {number} ttlSeconds - TTL in seconds
 * @returns {Date} Expiration date
 */
export function calculateExpiresAt(currentTime, ttlSeconds) {
  return new Date(currentTime + ttlSeconds * 1000);
}

/**
 * Check if a paste is expired
 * @param {Date} expiresAt - Expiration date
 * @param {number} currentTime - Current time in milliseconds
 * @returns {boolean} True if expired
 */
export function isExpired(expiresAt, currentTime) {
  if (!expiresAt) return false;
  return expiresAt.getTime() <= currentTime;
}
