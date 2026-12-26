<script setup lang="ts">
import { ref, onBeforeUnmount, watch, nextTick } from "vue";

import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  TicketPercent,
  UserRound,
} from "lucide-vue-next";
import Price from "./Price.vue";
import { useCart } from "./cart";
import { useOrders, usedMessage } from "./orders";
import Items from "./Items.vue";
import Empty from "./Empty.vue";
import Amounts from "./Amounts.vue";
defineProps<{ basket?: boolean }>();
const cart = useCart(),
  orders = useOrders();
const expanded = ref(false),
  field = ref<HTMLInputElement>();
function toggle() {
  expanded.value = !expanded.value;
  if (expanded.value)
    nextTick(() => field.value?.focus({ preventScroll: true }));
}
function removePromo() {
  cart.promo = false;
  code.value = "";
  error.value = "";
  expanded.value = false;
}
const code = ref(""),
  error = ref(""),
  leaving = ref(false);
onBeforeUnmount(() => (cart.promo = false));
watch(
  () => orders.used,
  (order) => {
    if (order && !orders.processing && (code.value || cart.promo)) {
      cart.promo = false;
      error.value = usedMessage;
    }
  },
);
function apply() {
  error.value = orders.apply(code.value);
}
async function confirm() {
  if (leaving.value || orders.busy) return;
  leaving.value = true;
  const result = await orders.confirm();
  if (result.id) return;
  error.value = result.error || "";
  cart.promo = false;
  leaving.value = false;
}
</script>
<template>
  <div>
    <RouterLink class="back" :to="basket ? '/catalogo' : '/carrito'"
      ><ArrowLeft />{{
        basket ? "Volver al catálogo" : "Volver al carrito"
      }}</RouterLink
    >
    <template v-if="cart.items.length || leaving"
      ><h1>{{ basket ? "Mi carrito" : "Tramitar pedido" }}</h1>
      <div class="columns checkoutLayout">
        <section class="box">
          <h2>Tus regalos</h2>
          <RouterLink v-if="!basket" class="buyer" to="/account"
            ><UserRound :size="17" />{{ orders.current }}</RouterLink
          >
          <Items :items="cart.items" :editable="!leaving" />
          <p v-if="cart.storageError" role="alert">
            No se ha podido guardar el carrito en este navegador.
          </p>
        </section>
        <section class="box summaryBox">
          <h2>Resumen del pedido</h2>
          <template v-if="basket"
            ><div class="amounts">
              <strong class="row"
                >Subtotal<Price
                  :value="cart.amounts.subtotal"
                  variant="summary"
              /></strong>
            </div>
            <RouterLink class="btn" to="/checkout"
              >Tramitar pedido</RouterLink
            ></template
          >
          <template v-else>
            <div v-if="!cart.promo" class="promo">
              <button
                class="promoToggle"
                :aria-expanded="expanded"
                aria-controls="promoForm"
                @click="toggle"
              >
                <TicketPercent :size="19" />¿Tienes un código
                promocional?<ChevronDown :size="17" />
              </button>
              <div
                class="slide"
                :class="{ revealed: expanded }"
                :inert="!expanded"
                id="promoForm"
              >
                <div>
                  <form @submit.prevent="apply">
                    <div class="code">
                      <input
                        id="code"
                        ref="field"
                        aria-label="Código promocional"
                        v-model="code"
                        placeholder="Introduce tu código"
                        :aria-invalid="!!error"
                        :aria-describedby="error ? 'error' : undefined"
                        @input="error = ''"
                      /><button class="btn" :disabled="!code.trim()">
                        Aplicar
                      </button>
                    </div>
                    <small v-if="error" id="error" role="alert">{{
                      error
                    }}</small>
                  </form>
                </div>
              </div>
            </div>
            <div class="applied" v-else>
              <span role="status"
                ><CheckCircle2 :size="18" />Código de descuento aplicado
                correctamente.</span
              ><button :disabled="leaving" @click="removePromo">
                Retirar código
              </button>
            </div>
            <RouterLink
              v-if="orders.previous"
              class="textLink"
              :to="'/account/orders/' + orders.previous.id"
              >Ver pedido</RouterLink
            >
            <p v-if="orders.pending && !orders.processing" role="status">
              Ya hay un pedido en proceso.
            </p>
            <Amounts checkout :values="cart.amounts" :promo="cart.promo" />

            <button
              class="btn"
              :disabled="
                !cart.promo ||
                cart.amounts.total !== 0 ||
                !!orders.pending ||
                orders.busy ||
                leaving
              "
              @click="confirm"
            >
              {{ leaving ? "Confirmando…" : "Confirmar pedido" }}
            </button>
            <small>Este pedido no generará cargos.</small>
          </template>
        </section>
      </div></template
    >
    <section
      class="center empty"
      v-else-if="orders.previous && error === usedMessage"
    >
      <h1>Pedido confirmado</h1>
      <p role="alert">{{ error }}</p>
      <RouterLink class="btn" :to="'/pedido/' + orders.previous.id"
        >Ver pedido</RouterLink
      >
    </section>
    <Empty
      v-else
      title="Tu carrito está vacío"
      subtitle="Elige un regalo del catálogo para empezar."
    />
  </div>
</template>
