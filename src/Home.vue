<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import {
  ArrowRight,
  ArrowUpRight,
  Gamepad2,
  CreditCard,
  LayoutGrid,
  X,
} from "lucide-vue-next";
import { products } from "./data/products";
import Price from "./Price.vue";
const categories = ["Todos", ...new Set(products.map((p) => p.category))];
const active = ref("Todos"),
  route = useRoute();
const query = computed(() => String(route.query.q || ""));
watch(query, () => (active.value = "Todos"));
import { findProducts } from "./search";
const shown = computed(() =>
  findProducts(query.value).filter(
    (p) => active.value === "Todos" || active.value === p.category,
  ),
);
</script>
<template>
  <div>
    <section v-if="route.path === '/'" class="hero">
      <img src="/hero.webp" alt="" fetchpriority="high" />
      <div>
        <h1>Un regalo,<br />mil posibilidades<span>.</span></h1>
        <p>Descubre nuestra selección de regalos digitales.</p>
        <RouterLink to="/catalogo" class="btn"
          >Ver catálogo <ArrowRight :size="18"
        /></RouterLink>
      </div>
    </section>
    <section id="catalogo">
      <div class="row filters">
        <h1 v-if="route.path !== '/'">Catálogo</h1>
        <h2 v-else>Catálogo</h2>
        <div class="chips">
          <button
            v-for="cat in categories"
            :key="cat"
            :aria-pressed="active === cat"
            @click="active = cat"
          >
            <component
              :is="
                cat === 'Ocio'
                  ? Gamepad2
                  : cat === 'Tarjetas'
                    ? CreditCard
                    : LayoutGrid
              "
              :size="17"
            />{{ cat }}
          </button>
        </div>
      </div>
      <RouterLink v-if="query" class="clear" to="/catalogo"
        >Resultados para «{{ query }}» <X :size="16"
      /></RouterLink>
      <div class="grid" aria-live="polite">
        <RouterLink
          v-for="(p, i) in shown"
          :style="{
            animationDelay: 'calc(var(--step) * ' + Math.min(i, 5) + ')',
          }"
          :key="p.id"
          :to="'/producto/' + p.slug"
          class="card"
          ><div class="art"><img :src="p.coverImage" alt="" /></div>
          <div class="row">
            <h3>{{ p.title }}</h3>
            <span><ArrowUpRight :size="20" /></span>
          </div>
          <p>{{ p.shortDescription }}</p>
          <strong
            ><Price
              v-if="p.available"
              :value="p.price"
              variant="catalog"
            /><template v-else>No disponible</template></strong
          ></RouterLink
        >
        <p v-if="!shown.length">
          No hay regalos que coincidan con tu búsqueda.
        </p>
      </div>
    </section>
  </div>
</template>
