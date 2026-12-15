/** The location a manager is working on, kept per browser and sent as `X-Shop-Id`. */
const KEY = "zbritjasot.actingShop";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const listeners = new Set<() => void>();

export function readActingShopId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const value = window.localStorage.getItem(KEY);
  // Untrusted storage: only a UUID may ever become the X-Shop-Id header value.
  return value && UUID.test(value) ? value : null;
}

export function writeActingShopId(id: string): void {
  window.localStorage.setItem(KEY, id);
  listeners.forEach((listener) => listener());
}

export function clearActingShopId(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

export function subscribeActingShop(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}
