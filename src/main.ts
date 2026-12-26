import { createApp, nextTick } from "vue";
import { createPinia } from "pinia";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import Home from "./Home.vue";
import Detail from "./Detail.vue";
import Checkout from "./Checkout.vue";
import Receipt from "./Receipt.vue";
import Account from "./Account.vue";
import Empty from "./Empty.vue";
import "@fontsource-variable/inter";
import "./style.css";
import "./polish.css";
import "./storefront.css";
import "./redesign.css";
import "./motion.css";
import Privacy from "./Privacy.vue";
import { migrate, useAccount } from "./account";
import { useOrders } from "./orders";
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: Home },
    { path: "/catalogo", component: Home },
    { path: "/producto/:slug", component: Detail },
    { path: "/carrito", component: Checkout, props: { basket: true } },
    { path: "/checkout", component: Checkout },
    { path: "/pedido/:id", component: Receipt },
    { path: "/privacidad", component: Privacy },
    { path: "/account", component: Account },
    { path: "/account/create", component: Account, props: { create: true } },
    { path: "/account/orders", component: Account, props: { list: true } },
    {
      path: "/account/orders/:id",
      component: Receipt,
      props: { detail: true },
    },
    { path: "/regalo/:slug", redirect: (to) => "/producto/" + to.params.slug },
    { path: "/pedido", redirect: "/checkout" },
    { path: "/confirmacion/:id", redirect: (to) => "/pedido/" + to.params.id },
    { path: "/:pathMatch(.*)*", component: Empty },
  ],
  scrollBehavior(to, from, saved) {
    return nextTick().then(() => saved ?? { top: 0 });
  },
});
router.beforeEach((to) => {
  const orders = useOrders();
  if (
    orders.processing &&
    router.currentRoute.value.matched.length &&
    to.path !== "/pedido/" + orders.processing.order.id
  )
    return false;
  if (
    useAccount().exists &&
    to.matched.some((r) => r.path === "/account/create")
  )
    return { path: "/account", query: to.query };
  if (orders.current) return;
  if (to.matched.some((r) => r.path === "/checkout"))
    return {
      path: useAccount().exists ? "/account" : "/account/create",
      query: { volver: "/checkout" },
    };
  if (
    to.matched.some(
      (r) => r.path.startsWith("/account/orders") || r.path === "/pedido/:id",
    )
  )
    return "/account";
});
router.afterEach(async (to, from) => {
  if (to.path !== from.path) {
    await nextTick();
    document.querySelector("main")?.focus({ preventScroll: true });
  }
});
migrate().then(() =>
  createApp(App).use(createPinia()).use(router).mount("#app"),
);
