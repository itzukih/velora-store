<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  UserRound,
  ShoppingBag,
  X,
  ArrowRight,
  Menu,
  House,
  LayoutGrid,
  Package,
  ChevronRight,
} from "lucide-vue-next";
import Price from "./Price.vue";
import { useCart } from "./cart";
import { notice, notify } from "./notice";
import { useOrders } from "./orders";
const orders = useOrders(),
  router = useRouter();
watch(
  () => orders.profile?.reduced,
  (v) => document.documentElement.classList.toggle("still", !!v),
  { immediate: true },
);
function sync(event: StorageEvent) {
  const before = account.active?.id;
  if (!event.key || event.key.startsWith("velora-")) orders.refresh();
  if (before !== account.active?.id) {
    notice.value = "";
    drawer.value?.close();
    if (before && account.state === "deleted") {
      router.replace("/");
      return;
    }
    if (route.path === "/account/create" && account.exists)
      router.replace({ path: "/account", query: route.query });
  }
  if (event.key === "velora-cart" || !event.key) cart.sync();
  if (
    !orders.current &&
    /^\/(checkout|pedido|account\/orders)/.test(route.path)
  )
    router.replace("/account");
}
onMounted(() => window.addEventListener("storage", sync));
onUnmounted(() => window.removeEventListener("storage", sync));
function protectImage(event: DragEvent | Event) {
  const target = event.target;
  if (target instanceof HTMLImageElement) event.preventDefault();
}
onMounted(() => {
  document.addEventListener("contextmenu", protectImage);
  document.addEventListener("dragstart", protectImage);
});
onUnmounted(() => {
  document.removeEventListener("contextmenu", protectImage);
  document.removeEventListener("dragstart", protectImage);
});
import Portrait from "./Portrait.vue";
import { useAccount } from "./account";
const account = useAccount();
const sessionEpoch = ref(0);
watch(
  () => account.active?.id,
  (id, old) => {
    if (old && id !== old) sessionEpoch.value++;
  },
);
import SmartSearch from "./SmartSearch.vue";
import Items from "./Items.vue";
import Processing from "./Processing.vue";
import { schedule } from "./processing";
async function complete() {
  const operation = orders.processing;
  if (!operation) return;
  const id = await orders.finish(operation.order.id);
  if (!id) return;
  await router.replace("/pedido/" + id);
  orders.processing = null;
  await nextTick();
  document.querySelector("main")?.focus({ preventScroll: true });
}
onMounted(async () => {
  await router.isReady();
  watch(
    () => orders.processing,
    (operation, _, cleanup) => {
      if (operation) {
        drawer.value?.close();
        cleanup(schedule(operation, complete));
      }
    },
    { immediate: true },
  );
});
function freeze(el: Element) {
  const box = el.getBoundingClientRect();
  const node = el as HTMLElement;
  node.inert = true;
  node.setAttribute("aria-hidden", "true");
  Object.assign(node.style, {
    position: "fixed",
    width: box.width + "px",
    top: box.top + "px",
    left: box.left + "px",
    margin: "0",
  });
}
const sections = [
  { path: "/", title: "Inicio", icon: House },
  { path: "/catalogo", title: "Catálogo", icon: LayoutGrid },
  { path: "/account", title: "Mi cuenta", icon: UserRound },
  { path: "/account/orders", title: "Mis pedidos", icon: Package },
];
function active(path: string) {
  if (route.path.startsWith("/producto/")) return path === "/catalogo";
  if (
    route.path.startsWith("/pedido/") ||
    route.path.startsWith("/account/orders")
  )
    return path === "/account/orders";
  if (route.path.startsWith("/account/")) return path === "/account";
  return path === route.path;
}
const cart = useCart(),
  route = useRoute();
watch(
  () => cart.ids.length,
  (n, old) => {
    if (n > old && orders.profile?.notices !== false)
      notify("Regalo añadido al carrito");
  },
);
const drawer = ref<HTMLDialogElement>(),
  menu = ref(false);
watch(
  () => route.fullPath,
  () => {
    if (notice.value === "Regalo añadido al carrito") notice.value = "";

    drawer.value?.close();
  },
  { immediate: true },
);
async function open(nav = false) {
  menu.value = nav;
  await nextTick();
  drawer.value?.showModal();
}
</script>
<template>
  <header :inert="!!orders.processing">
    <div class="wrap bar">
      <button class="icon mobile" aria-label="Abrir menú" @click="open(true)">
        <Menu />
      </button>
      <RouterLink class="logo" to="/" aria-label="Velora Store, inicio"
        ><img src="/velora.svg" alt="" />velora<span>store</span></RouterLink
      >
      <SmartSearch />
      <div class="actions">
        <RouterLink class="icon" aria-label="Mi perfil" to="/account"
          ><Portrait
            v-if="account.active"
            :avatar="account.active.avatar"
            :name="account.active.name" /><UserRound
            v-else
            :size="22" /></RouterLink
        ><button
          class="bag"
          @click="open()"
          :aria-label="'Carrito, ' + cart.items.length + ' regalos'"
        >
          <ShoppingBag :size="21" /><span>Carrito</span
          ><b :key="cart.items.length">{{ cart.items.length }}</b>
        </button>
      </div>
    </div>
  </header>
  <main class="wrap" :inert="!!orders.processing" tabindex="-1">
    <RouterView v-slot="{ Component }"
      ><Transition :key="sessionEpoch" name="page" @before-leave="freeze"
        ><component :is="Component" :key="route.path" /></Transition
    ></RouterView>
  </main>
  <footer :inert="!!orders.processing">
    <div class="wrap">
      <RouterLink to="/" class="logo"
        ><img src="/velora.svg" alt="" />velora<span>store</span></RouterLink
      >
      <nav aria-label="Pie de página">
        <RouterLink to="/catalogo">Catálogo</RouterLink
        ><RouterLink to="/account">Cuenta</RouterLink
        ><RouterLink to="/account/orders">Pedidos</RouterLink
        ><RouterLink to="/privacidad">Información y privacidad</RouterLink>
      </nav>
      <small>© {{ new Date().getFullYear() }} Velora Store</small>
    </div>
  </footer>
  <dialog
    ref="drawer"
    :class="{ mobileDrawer: menu }"
    aria-labelledby="panel"
    @click.self="drawer?.close()"
    @pointerdown.self.prevent="drawer?.close()"
  >
    <div class="drawer">
      <div class="row">
        <h2 id="panel">
          {{ menu ? "Menú" : "Carrito (" + cart.items.length + ")" }}
        </h2>
        <button
          class="icon"
          autofocus
          aria-label="Cerrar"
          @click="drawer?.close()"
        >
          <X />
        </button>
      </div>
      <nav v-if="menu" aria-label="Menú principal" @click="drawer?.close()">
        <RouterLink
          v-for="s in sections.slice(0, orders.profile ? 4 : 3)"
          :key="s.path"
          :to="s.path"
          :class="{ selected: active(s.path) }"
          ><component :is="s.icon" :size="20" />{{ s.title
          }}<ChevronRight :size="16"
        /></RouterLink>
      </nav>
      <template v-else-if="cart.items.length">
        <Items :items="cart.items" editable />
        <p v-if="cart.storageError">No se pudo guardar en este dispositivo.</p>
        <div class="bottom">
          <strong class="row"
            >Subtotal <Price :value="cart.amounts.subtotal" variant="summary"
          /></strong>
          <RouterLink class="btn" to="/checkout" @click="drawer?.close()"
            >Tramitar pedido <ArrowRight
          /></RouterLink>
          <RouterLink class="textLink center" to="/carrito"
            >Ver carrito</RouterLink
          ><button @click="drawer?.close()">Seguir explorando</button>
        </div>
      </template>
      <div v-else class="center">
        <ShoppingBag />
        <h3>Tu carrito está vacío</h3>
        <RouterLink class="btn" to="/catalogo" @click="drawer?.close()"
          >Ver catálogo</RouterLink
        >
      </div>
    </div>
  </dialog>
  <Transition name="process"
    ><Processing
      v-if="orders.processing"
      :operation="orders.processing"
      :error="orders.failure"
      @retry="complete"
  /></Transition>
  <div role="status" class="live">
    <Transition name="toast"
      ><span v-if="notice">{{ notice }}</span></Transition
    >
  </div>
</template>
