import {
  exclusive,
  pendingKey,
  remaining,
  startPending,
  type Pending,
} from "./processing";
import { defineStore } from "pinia";
import { useAccount, historyKey as key } from "./account";
import { computed, ref, watch } from "vue";
import { useCart, totals, validCode } from "./cart";

export type Gift = {
  id: string;
  name: string;
  image: string;
  description: string;
  type: string;
  price: number | null;
  reveal?: string;
  reference: string;
  giftCode?: string;
  status: "Pendiente de entrega";
};
export interface Order {
  id: string;
  date: string;
  ownerId: string;
  profile: string;
  items: Gift[];
  amounts: ReturnType<typeof totals>;
  status: "Confirmado";
}

export const usedMessage = "Este código de descuento ya ha sido utilizado.";
export const invalidMessage =
  "No se ha encontrado ningún código de descuento con ese nombre.";
const failed =
  "No se pudo guardar el pedido. Comprueba el almacenamiento de este navegador.";
const validName = (s: unknown): s is string =>
  typeof s === "string" && s.trim().length > 0 && s.length <= 36;
const validPrice = (p: unknown) =>
  p === null || (typeof p === "number" && Number.isFinite(p) && p >= 0);
function isGift(p: Gift) {
  return (
    p &&
    [p.id, p.name, p.description, p.type, p.image].every(
      (v) => typeof v === "string",
    ) &&
    /^\/[\w./-]+$/.test(p.image) &&
    !p.image.startsWith("//") &&
    validPrice(p.price) &&
    (p.giftCode === undefined || typeof p.giftCode === "string") &&
    /^VR-[A-Z0-9-]+-\d+$/.test(p.reference) &&
    p.status === "Pendiente de entrega"
  );
}
function isOrder(o: Order) {
  if (
    !o ||
    typeof o.id !== "string" ||
    !/^VL-[A-F0-9]+$/.test(o.id) ||
    !validName(o.profile) ||
    typeof o.date !== "string" ||
    !Number.isFinite(Date.parse(o.date)) ||
    o.status !== "Confirmado" ||
    !Array.isArray(o.items) ||
    !o.items.length ||
    !o.items.every(isGift)
  )
    return false;
  const expected = totals(o.items, true);
  return (
    o.amounts?.total === 0 &&
    o.amounts.subtotal === expected.subtotal &&
    o.amounts.discount === expected.discount
  );
}
export const useOrders = defineStore("orders", () => {
  const cart = useCart();
  const pending = ref<Pending | null>(null);
  const processing = ref<Pending | null>(null);
  const failure = ref("");
  function readPending() {
    const raw = localStorage.getItem(pendingKey);
    if (raw === null) return null;
    const p: Pending = JSON.parse(raw);
    if (
      !p ||
      !isOrder(p.order) ||
      !Number.isSafeInteger(p.started) ||
      p.started > Date.now() + 5000 ||
      !Number.isInteger(p.duration) ||
      p.duration < 3000 ||
      p.duration > 5000 ||
      p.promo !== "MGB-2027" ||
      new Set(p.order.items.map((g) => g.id)).size !== p.order.items.length
    )
      throw Error("Pedido pendiente no válido");
    return p;
  }
  const account = useAccount();
  const profile = computed(() => account.active);
  const history = ref<Order[]>([]);
  const broken = ref(false),
    busy = ref(false),
    used = ref(false);
  const current = computed(() => profile.value?.name || "");
  const mine = computed(() =>
    history.value.filter(
      (o) => o.ownerId === profile.value?.id && !!profile.value,
    ),
  );
  const previous = computed(() => mine.value[0]);
  function refresh() {
    account.refresh();
    load();
  }
  function load() {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.every(isOrder)) throw Error();
      history.value = profile.value
        ? parsed.filter((o) => o.ownerId === profile.value!.id)
        : [];
      used.value =
        !!profile.value &&
        parsed.some((order: Order) => order.ownerId === profile.value!.id);
      const operation = readPending();
      pending.value =
        operation?.order.ownerId === profile.value?.id && profile.value
          ? operation
          : null;
      if (operation && !pending.value) throw Error();
      broken.value = false;
    } catch {
      history.value = [];
      pending.value = null;
      broken.value = true;
    }
  }
  refresh();
  processing.value = pending.value;
  watch(
    () => profile.value?.id,
    () => {
      cart.promo = false;
      processing.value = null;
      pending.value = null;
      history.value = [];
      failure.value = "";
      load();
    },
    { flush: "sync" },
  );
  function apply(code: string) {
    refresh();
    cart.promo = false;
    if (!validCode(code)) return invalidMessage;
    if (broken.value) return failed;
    if (used.value) return usedMessage;
    cart.promo = true;
    return "";
  }
  function reserve(ownerId?: string) {
    refresh();
    if (!current.value || !ownerId || profile.value?.id !== ownerId)
      return { error: "Accede a tu cuenta para continuar." };
    if (broken.value) return { error: failed };
    if (used.value) return { error: usedMessage };
    if (pending.value) return { error: "Ya hay un pedido en proceso." };
    if (!cart.promo || cart.amounts.total !== 0 || !cart.items.length)
      return { error: "Revisa los regalos y el descuento." };
    const token = Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) =>
      n.toString(16).padStart(8, "0"),
    )
      .join("")
      .toUpperCase();
    const order: Order = {
      id: "VL-" + token,
      date: new Date().toISOString(),
      ownerId,
      profile: current.value,
      status: "Confirmado",
      amounts: cart.amounts,
      items: cart.items.map((p, i) => ({
        id: p.id,
        name: p.title,
        description: p.shortDescription,
        type: p.platform,
        image: p.coverImage,
        price: p.price,
        reveal: p.reveal,
        giftCode: p.giftCode,
        status: "Pendiente de entrega",
        reference:
          "VR-" +
          (p.giftReference.toUpperCase().replace(/[^A-Z0-9]/g, "") || "G") +
          "-" +
          token.slice(0, 8) +
          "-" +
          (i + 1),
      })),
    };
    if (!isOrder(order)) return { error: failed };
    const operation = startPending(order);
    localStorage.setItem(pendingKey, JSON.stringify(operation));
    pending.value = processing.value = operation;
    failure.value = "";
    return { id: order.id };
  }
  async function confirm(): Promise<{ id?: string; error?: string }> {
    if (busy.value || processing.value) return {};
    busy.value = true;
    try {
      const owner = profile.value?.id;
      return await exclusive(() => reserve(owner));
    } catch {
      return { error: failed };
    } finally {
      busy.value = false;
    }
  }
  function finalize(id: string) {
    refresh();
    if (broken.value) throw Error();
    const p = pending.value;
    const existing = history.value.find((o) => o.id === id);
    if (!p && existing) {
      cart.sync();
      return id;
    }
    if (
      !p ||
      p.order.id !== id ||
      remaining(p) > 0 ||
      p.order.ownerId !== profile.value?.id ||
      p.order.amounts.total !== 0 ||
      !validCode(p.promo)
    )
      throw Error();
    // La escritura del historial es el punto de confirmación. Si se interrumpe
    // la limpieza, el mismo id permite completarla sin insertar otra vez.
    if (!existing) {
      if (used.value) throw Error();
      const order = { ...p.order, date: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify([order]));
      history.value = [order];
    }
    used.value = true;
    localStorage.removeItem("velora-cart");
    cart.sync();
    localStorage.removeItem(pendingKey);
    pending.value = null;
    return id;
  }
  async function finish(id: string) {
    if (busy.value || processing.value?.order.id !== id) return;
    busy.value = true;
    failure.value = "";
    try {
      return await exclusive(() => finalize(id));
    } catch {
      failure.value = failed;
    } finally {
      busy.value = false;
    }
  }
  return {
    pending,
    processing,
    failure,
    finish,
    profile,
    used,

    current,
    mine,
    previous,
    history,
    broken,
    busy,
    refresh,
    apply,

    confirm,
  };
});
