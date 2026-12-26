import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { exclusive, pendingKey } from "./processing";

export const accountKey = "velora-account-v2",
  legacyKey = "velora-profiles",
  historyKey = "velora-orders",
  usedKey = "velora-mgb-2027-used";
export const avatars = [
  "Iniciales",
  "Luna",
  "Flor",
  "Planeta",
  "Rayo",
  "Montaña",
] as const;
export const languages = {
  "es-ES": "Español (España)",
  "es-MX": "Español (México)",
  "en-GB": "English (UK)",
};
export type Details = {
  name: string;
  username: string;
  avatar: (typeof avatars)[number];
  language: keyof typeof languages;
  reduced: boolean;
  notices: boolean;
};
export type Profile = Details & {
  id: string;
  createdAt: string;
  updatedAt: string;
};
type Account =
  | { version: 2; profile: Profile; signedIn: boolean; importing?: boolean }
  | { version: 2; deleted: true };
export const validUsername = (s: string) => /^[a-z][a-z0-9_]{2,23}$/.test(s);
export const validDisplay = (s: string) =>
  s.length <= 36 &&
  /[\p{L}\p{N}]/u.test(s) &&
  !s.includes("@") &&
  s.toLowerCase() !== "invitado";
export function suggest(name: string) {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 24);
  return validUsername(slug) ? slug : "";
}
export function defaults(name = ""): Details {
  return {
    name,
    username: suggest(name) || (name ? "velora_user" : ""),
    avatar: "Iniciales",
    language: "es-ES",
    reduced: false,
    notices: true,
  };
}
function validFields(p: Details) {
  return (
    typeof p.name === "string" &&
    !!p.name.trim() &&
    p.name.length <= 36 &&
    typeof p.username === "string" &&
    validUsername(p.username) &&
    avatars.includes(p.avatar) &&
    Object.hasOwn(languages, p.language) &&
    typeof p.reduced === "boolean" &&
    typeof p.notices === "boolean"
  );
}
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(
    bytes,
    (n, i) =>
      ([4, 6, 8, 10].includes(i) ? "-" : "") + n.toString(16).padStart(2, "0"),
  ).join("");
}
function makeProfile(fields: Details): Profile {
  const now = new Date().toISOString();
  return { ...fields, id: uuid(), createdAt: now, updatedAt: now };
}
function read(): Account | null {
  const raw = localStorage.getItem(accountKey);
  if (raw === null) return null;
  const data = JSON.parse(raw);
  if (data?.version !== 2) throw Error();
  if (data.deleted === true) return { version: 2, deleted: true };
  const p = data.profile;
  if (
    !p ||
    !validFields(p) ||
    typeof data.signedIn !== "boolean" ||
    !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(p.id) ||
    !Number.isFinite(Date.parse(p.createdAt)) ||
    !Number.isFinite(Date.parse(p.updatedAt))
  )
    throw Error();
  return data;
}
function write(data: Account) {
  localStorage.setItem(accountKey, JSON.stringify(data));
}
export function discardReceipt() {
  try {
    sessionStorage.removeItem("velora-order");
  } catch {
    /* Almacenamiento de sesión bloqueado. */
  }
}
// La migración solo puede iniciarse en ausencia del registro versionado.
// Se guarda el UUID antes de asignar el historial para reanudar si se interrumpe.
function importLegacy(profile: Profile, guest = false) {
  const rows = JSON.parse(localStorage.getItem(historyKey) || "[]");
  if (!Array.isArray(rows)) throw Error();
  let changed = false;
  for (const row of rows) {
    if (
      row &&
      row.ownerId === undefined &&
      (!guest || row.profile === "Invitado")
    ) {
      row.ownerId = profile.id;
      changed = true;
    }
  }
  if (changed) localStorage.setItem(historyKey, JSON.stringify(rows));
  const operation = JSON.parse(localStorage.getItem(pendingKey) || "null");
  if (
    operation?.order &&
    operation.order.ownerId === undefined &&
    operation.order.profile === profile.name
  ) {
    operation.order.ownerId = profile.id;
    localStorage.setItem(pendingKey, JSON.stringify(operation));
  }
}
export async function migrate() {
  discardReceipt();
  try {
    if (!localStorage.getItem(legacyKey)) return;
    await exclusive(() => {
      const data = read();
      if (data) {
        if ("profile" in data && data.importing) {
          importLegacy(data.profile);
          write({ version: 2, profile: data.profile, signedIn: data.signedIn });
        }
        localStorage.removeItem(legacyKey);
        return;
      }
      const old = JSON.parse(localStorage.getItem(legacyKey) || "null");
      const usable = (n: unknown): n is string =>
        typeof n === "string" &&
        !!n.trim() &&
        n.length <= 36 &&
        n !== "Invitado";
      const names = Array.isArray(old?.names) ? old.names.filter(usable) : [];
      const name = usable(old?.name)
        ? old.name
        : names.includes(old?.active)
          ? old.active
          : names[0];
      if (!name) return;
      const profile = makeProfile({
        ...defaults(name),
        reduced: old.reduced === true,
        notices: old.notices !== false,
      });
      write({
        version: 2,
        profile,
        signedIn: old.signedIn !== false,
        importing: true,
      });
      importLegacy(profile);
      write({ version: 2, profile, signedIn: old.signedIn !== false });
      localStorage.removeItem(legacyKey);
    });
  } catch {
    /* El lector bloquea escrituras sobre datos ilegibles. */
  }
}
export const useAccount = defineStore("account", () => {
  const active = ref<Profile | null>(null);
  const state = ref<"empty" | "active" | "closed" | "deleted" | "error">(
    "empty",
  );
  const exists = computed(
    () => state.value === "closed" || state.value === "active",
  );
  const saving = ref(false);
  let snapshot: string | null = null;
  function refresh() {
    discardReceipt();
    try {
      const data = read();
      snapshot = localStorage.getItem(accountKey);
      active.value =
        data && "profile" in data && data.signedIn ? data.profile : null;
      state.value = !data
        ? "empty"
        : "deleted" in data
          ? "deleted"
          : data.signedIn
            ? "active"
            : "closed";
    } catch {
      active.value = null;
      state.value = "error";
    }
  }
  refresh();
  async function mutate(change: (profile: Profile | null) => void) {
    if (saving.value) return false;
    saving.value = true;
    const expected = snapshot;
    try {
      return await exclusive(() => {
        if (
          localStorage.getItem(accountKey) !== expected ||
          localStorage.getItem(pendingKey)
        )
          return false;
        const data = read();
        change(data && "profile" in data ? data.profile : null);
        return true;
      });
    } catch {
      return false;
    } finally {
      refresh();
      saving.value = false;
    }
  }
  function create(fields: Details) {
    if (exists.value || !validFields(fields) || !validDisplay(fields.name))
      return Promise.resolve(false);
    return mutate((existing) => {
      if (existing) throw Error();
      const profile = makeProfile(fields);
      if (!read() && localStorage.getItem(legacyKey))
        importLegacy(profile, true);
      write({ version: 2, profile, signedIn: true });
      localStorage.removeItem(legacyKey);
    });
  }
  function edit(fields: Partial<Details>, expected: Profile) {
    return mutate((p) => {
      if (
        !p ||
        p.id !== active.value?.id ||
        p.id !== expected.id ||
        p.updatedAt !== expected.updatedAt
      )
        throw Error();
      const profile = {
        ...p,
        ...fields,
        updatedAt: new Date(
          Math.max(Date.now(), Date.parse(p.updatedAt) + 1),
        ).toISOString(),
      };
      if (!validFields(profile) || !validDisplay(profile.name)) throw Error();
      write({ version: 2, profile, signedIn: true });
    });
  }
  function session(signedIn: boolean) {
    return mutate((profile) => {
      if (!profile || signedIn !== (state.value === "closed")) throw Error();
      write({ version: 2, profile, signedIn });
    });
  }
  function erase() {
    const id = active.value?.id;
    return mutate((profile) => {
      if (!profile || profile.id !== id) throw Error();
      const raw = localStorage.getItem(historyKey);
      if (raw) {
        const rows = JSON.parse(raw);
        if (!Array.isArray(rows)) throw Error();
        const others = rows.filter((o) => o?.ownerId && o.ownerId !== id);
        if (others.length)
          localStorage.setItem(historyKey, JSON.stringify(others));
        else localStorage.removeItem(historyKey);
      }
      localStorage.removeItem(legacyKey);
      localStorage.removeItem(usedKey);
      write({ version: 2, deleted: true });
    });
  }
  return {
    state,
    active,
    saving,
    exists,
    refresh,
    create,
    edit,
    session,
    erase,
  };
});
