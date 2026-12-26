<script setup lang="ts">
import { computed, ref, nextTick } from "vue";
import { useRoute } from "vue-router";
import { Check, ArrowLeft, Copy, X } from "lucide-vue-next";
import { useOrders, type Gift } from "./orders";
import { products } from "./data/products";
import Items from "./Items.vue";
import Empty from "./Empty.vue";
import Amounts from "./Amounts.vue";
defineProps<{ detail?: boolean }>();
const orders = useOrders(),
  route = useRoute();
const order = computed(() => orders.mine.find((o) => o.id === route.params.id));
const gift = ref<Gift>(),
  dialog = ref<HTMLDialogElement>(),
  feedback = ref("");
function resolved(item: Gift): Gift {
  const product = products.find(
    (p) => p.id === item.id || p.coverImage === item.image,
  );
  return {
    ...item,
    reveal: item.reveal || product?.reveal,
    giftCode: item.giftCode || product?.giftCode,
  };
}
async function show(item: Gift) {
  feedback.value = "";
  gift.value = resolved(item);
  await nextTick();
  dialog.value?.showModal();
}
async function copy() {
  if (!gift.value) return;
  try {
    await navigator.clipboard.writeText(gift.value.giftCode || gift.value.reference);
    feedback.value = gift.value.giftCode
      ? "Código copiado."
      : "Referencia copiada.";
  } catch {
    feedback.value = "Selecciona el código para copiarla manualmente.";
  }
}
</script>
<template>
  <div v-if="order" class="narrow" :class="{ receipt: !detail }">
    <RouterLink v-if="detail" class="back" to="/account/orders"
      ><ArrowLeft /> Volver a mis pedidos</RouterLink
    >
    <div v-else class="center">
      <div class="tick"><Check :size="36" /></div>
      <h1>Pedido confirmado</h1>
      <p>Los regalos se entregarán por separado.</p>
    </div>
    <section class="box stack">
      <div class="row summaryTitle">
        <component :is="detail ? 'h1' : 'strong'"
          >Pedido {{ order.id }}</component
        ><span class="badge">{{ order.status }}</span>
      </div>
      <small
        >{{
          new Date(order.date).toLocaleDateString(orders.profile?.language, {
            dateStyle: "long",
          })
        }}
        ·
        {{
          order.profile === "Invitado" ? "Pedido anterior" : order.profile
        }}</small
      >
      <Items v-if="!detail" :items="order.items" />
      <template v-else>
        <article
          class="giftCard"
          v-for="item in order.items"
          :key="item.reference"
        >
          <img :src="item.image" alt="" />
          <div>
            <h2>{{ item.reveal || item.name }}</h2>
            <small>{{ item.status }}</small>
          </div>
          <button class="btn" @click="show(item)">Ver Código</button>
        </article>
      </template>
      <Amounts :values="order.amounts" promo />
    </section>
    <div class="receiptLinks">
      <RouterLink v-if="!detail" class="btn" :to="'/account/orders/' + order.id"
        >Ver pedido</RouterLink
      >
      <RouterLink class="textLink" to="/">Volver a la tienda</RouterLink>
    </div>
    <dialog
      class="giftDialog"
      ref="dialog"
      aria-labelledby="giftTitle"
      @click.self="dialog?.close()"
    >
      <div v-if="gift">
        <button
          class="icon"
          aria-label="Cerrar"
          autofocus
          @click="dialog?.close()"
        >
          <X />
        </button>
        <img :src="gift.image" alt="" />
        <div class="stack">
          <h2 id="giftTitle">{{ gift.reveal || gift.name }}</h2>
          <small>{{ gift.type }} · {{ gift.status }}</small>
          <p>{{ gift.description }}</p>
          <strong>{{ gift.giftCode ? "Código de regalo" : "Referencia del regalo" }}</strong
          ><code>{{ gift.giftCode || gift.reference }}</code>
          <button class="btn" @click="copy">
            <Copy :size="18" />
            {{ gift.giftCode ? "Copiar código" : "Copiar referencia" }}
          </button>
          <small role="status">{{ feedback }}</small>
        </div>
      </div>
    </dialog>
  </div>
  <Empty
    v-else
    title="Pedido no disponible"
    subtitle="No hemos encontrado este pedido en el navegador."
  />
</template>
