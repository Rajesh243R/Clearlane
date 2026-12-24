const MAX_FAILED_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

export const getAdminAccessLockoutMs = (clientKey, now = Date.now()) => {
  const attempts = failedAttempts.get(clientKey);
  if (!attempts || attempts.resetAt <= now) {
    failedAttempts.delete(clientKey);
    return 0;
  }
  return attempts.count >= MAX_FAILED_ATTEMPTS
    ? attempts.resetAt - now
    : 0;
};

export const recordAdminAccessFailure = (clientKey, now = Date.now()) => {
  const previous = failedAttempts.get(clientKey);
  const active = previous && previous.resetAt > now;
  failedAttempts.set(clientKey, {
    count: active ? previous.count + 1 : 1,
    resetAt: active ? previous.resetAt : now + ATTEMPT_WINDOW_MS,
  });

  if (failedAttempts.size > 1000) {
    for (const [key, attempts] of failedAttempts) {
      if (attempts.resetAt <= now) failedAttempts.delete(key);
    }
  }
};

export const clearAdminAccessFailures = (clientKey) => {
  failedAttempts.delete(clientKey);
};
