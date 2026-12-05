export function readStoredString(key, fallback = '') {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredString(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly
  }
}

export function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly
  }
}

export function removeStoredKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}
