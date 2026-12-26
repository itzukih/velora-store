import { pendingKey } from "./processing";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import { products, type Product } from "./data/products";
export const currency = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});
export const money = (price: number | null) =>
  price === null ? "Precio pendiente" : currency.format(price);
export function totals(items: Pick<Product, "price">[], promo: boolean) {
  const subtotal = items.some((p) => p.price === null)
    ? null
    : items.reduce((sum, p) => sum + Math.round(p.price! * 100), 0) / 100;
  return {
    subtotal,
    discount: promo ? subtotal : 0,
    total: promo ? 0 : subtotal,
  };
}
export const validCode = (code: string) => code.trim() === "MGB-2027";
export const useCart = defineStore("cart", () => {
  function readIds() {
    let saved: unknown;
    try {
      saved = JSON.parse(localStorage.getItem("velora-cart") || "[]");
    } catch {
      saved = [];
    }
    return products
      .filter(
        (p) => p.available && Array.isArray(saved) && saved.includes(p.id),
      )
      .map((p) => p.id);
  }
  const ids = ref(readIds());
  let syncing = false;
  function sync() {
    syncing = true;
    try {
      ids.value = readIds();
    } finally {
      syncing = false;
    }
  }
  const items = computed(() =>
    products.filter((p) => ids.value.includes(p.id)),
  );
  const promo = ref(false);
  const amounts = computed(() => totals(items.value, promo.value));
  const storageError = ref(false);
  watch(
    ids,
    (value) => {
      if (!value.length) promo.value = false;
      if (syncing) return;
      try {
        localStorage.setItem("velora-cart", JSON.stringify(value));
      } catch {
        storageError.value = true;
      }
    },
    { deep: true, flush: "sync" },
  );
  function frozen() {
    try {
      return !!localStorage.getItem(pendingKey);
    } catch {
      return true;
    }
  }
  function add(p: Product) {
    if (frozen()) return;
    if (p.available && !ids.value.includes(p.id)) ids.value.push(p.id);
  }
  function remove(id: string) {
    if (frozen()) return;
    ids.value = ids.value.filter((item) => item !== id);
  }
  return {
    items,
    ids,
    promo,
    amounts,
    storageError,
    sync,
    add,
    remove,
  };
});
