<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import {
  ArrowLeft,
  ArrowDown,
  ShoppingBag,
  Check,
  ImageOff,
} from "lucide-vue-next";
import { products } from "./data/products";
import Price from "./Price.vue";
import { useCart } from "./cart";
import Empty from "./Empty.vue";
const route = useRoute(),
  cart = useCart();
const product = computed(() =>
  products.find((p) => p.slug === route.params.slug),
);
const description = ref<HTMLElement>(),
  coverError = ref(false),
  bannerError = ref(false);
function readMore() {
  description.value?.focus({ preventScroll: true });
  description.value?.scrollIntoView({
    behavior:
      document.documentElement.classList.contains("still") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
  });
}
</script>
<template>
  <article v-if="product" class="editorial">
    <div class="landscape">
      <img
        v-if="!bannerError"
        :src="product.bannerImage"
        alt=""
        fetchpriority="high"
        @error="bannerError = true"
      />
    </div>
    <div class="productWrap">
      <RouterLink class="returnCatalog" to="/catalogo"
        ><ArrowLeft :size="17" />Volver al catálogo</RouterLink
      >
      <div class="presentation">
        <div class="cover">
          <img
            v-if="!coverError"
            :src="product.coverImage"
            :alt="product.title"
            @error="coverError = true"
          /><span v-else><ImageOff /> Imagen no disponible</span>
        </div>
        <section class="buyPanel">
          <div>
            <small>{{ product.category }}</small>
            <h1>{{ product.title }}</h1>
            <p>{{ product.platform }}</p>
          </div>
          <div class="buyAction">
            <strong><Price :value="product.price" variant="product" /></strong>
            <Transition name="swap"
              ><RouterLink
                v-if="cart.ids.includes(product.id)"
                class="btn"
                to="/checkout"
                ><Check :size="19" />Añadido · Tramitar pedido</RouterLink
              >
              <button
                v-else
                class="btn"
                :disabled="!product.available"
                @click="cart.add(product)"
              >
                <ShoppingBag :size="19" />{{
                  product.available ? "Añadir al carrito" : "No disponible"
                }}
              </button></Transition
            >
          </div>
        </section>
      </div>
      <section class="intro">
        <p>{{ product.shortDescription }}</p>
        <a href="#descripcion" @click.prevent="readMore"
          >Leer más <ArrowDown :size="16"
        /></a>
      </section>
      <div class="productInfo">
        <section ref="description" tabindex="-1" id="descripcion">
          <h2>Descripción</h2>
          <div v-for="block in product.longDescription" :key="block.heading">
            <h3>{{ block.heading }}</h3>
            <p v-for="line in block.paragraphs" :key="line">{{ line }}</p>
            <ul v-if="block.points.length">
              <li v-for="point in block.points" :key="point">{{ point }}</li>
            </ul>
          </div>
        </section>
        <aside>
          <h2>Características</h2>
          <dl>
            <div v-for="(value, key) in product.specifications" :key="key">
              <dt>{{ key }}</dt>
              <dd>{{ value }}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  </article>
  <Empty v-else title="Regalo no encontrado" />
</template>
