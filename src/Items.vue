<script setup lang="ts">
import { Trash2 } from "lucide-vue-next";
import type { Gift } from "./orders";
import type { Product } from "./data/products";
import Price from "./Price.vue";
import { useCart } from "./cart";
defineProps<{ items: (Product | Gift)[]; editable?: boolean }>();
const cart = useCart();
</script>
<template>
  <TransitionGroup tag="ul" name="line" class="lines">
    <li v-for="p in items" :key="p.id">
      <img :src="'coverImage' in p ? p.coverImage : p.image" alt="" />
      <div>
        <strong>{{ "title" in p ? p.title : p.name }}</strong><small
          ><Price :value="p.price" variant="cart"
        /></small>
      </div>
      <button
        v-if="editable"
        class="icon"
        :aria-label="'Eliminar ' + ('title' in p ? p.title : p.name)"
        @click="cart.remove(p.id)"
      >
        <Trash2 :size="18" />
      </button>
    </li>
  </TransitionGroup>
</template>
