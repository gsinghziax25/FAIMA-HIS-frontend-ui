const STORAGE_PREFIX = "his";
// const STORAGE_VERSION = "v1";

function createKey(key) {
  return `${STORAGE_PREFIX}:${key}`;
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(
      createKey(key),
      JSON.stringify(value)
    );

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export function getFromStorage(
  key,
  defaultValue = null
) {
  try {
    const value = localStorage.getItem(createKey(key));

    if (value === null) return defaultValue;

    return JSON.parse(value);
  } catch {
    return defaultValue;
  }
}

export function removeFromStorage(key) {
  localStorage.removeItem(createKey(key));
}

export function clearStorage() {
  const prefix = `${STORAGE_PREFIX}:`;

  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);

    if (key.startsWith(prefix)) {
      localStorage.removeItem(key);
    }
  }
}