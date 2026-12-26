<script setup lang="ts">
import { Compass } from "lucide-vue-next";
defineProps<{ title?: string; subtitle?: string }>();
</script>
<template>
  <section class="center empty">
    <div class="tick"><Compass /></div>
    <h1>{{ title || "404 · Página no encontrada" }}</h1>
    <p>{{ subtitle || "No hemos encontrado la página que buscas." }}</p>
    <RouterLink class="btn" to="/catalogo">Ver catálogo</RouterLink>
  </section>
</template>
