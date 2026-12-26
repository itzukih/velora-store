import type { Order } from "./orders";
export const pendingKey = "velora-pending";
export interface Pending {
  order: Order;
  started: number;
  duration: number;
  promo: string;
}
export function startPending(order: Order): Pending {
  return {
    order,
    started: Date.now(),
    duration: 3000 + Math.floor(Math.random() * 2001),
    promo: "MGB-2027",
  };
}
export function remaining(p: Pending) {
  return Math.max(0, p.started + p.duration - Date.now());
}
export function schedule(p: Pending, finish: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function tick() {
    const delay = remaining(p);
    if (delay > 0) timer = setTimeout(tick, delay);
    else finish();
  }
  tick();
  return () => clearTimeout(timer);
}
// Las operaciones dentro del bloqueo son síncronas, sin esperas de interfaz.
export async function exclusive<T>(operation: () => T): Promise<T> {
  if (navigator.locks)
    return navigator.locks.request("velora-orders", operation);
  // Un único escritor de IndexedDB serializa las pestañas sin Web Locks.
  return new Promise<T>((resolve, reject) => {
    const request = indexedDB.open("velora-queue", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("lock");
    request.onerror = request.onblocked = () =>
      reject(Error("Bloqueo no disponible"));
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("lock", "readwrite");
      tx.onabort = () => reject(tx.error);
      tx.objectStore("lock").get(0).onsuccess = () => {
        try {
          resolve(operation());
        } catch (error) {
          reject(error);
        }
      };
      db.close();
    };
  });
}
