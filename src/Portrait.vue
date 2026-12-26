<script setup lang="ts">
import {
  Moon,
  Flower2,
  Orbit,
  Zap,
  Mountain,
  UserRound,
} from "lucide-vue-next";
import type { Details } from "./account";
defineProps<{ avatar: Details["avatar"]; name: string }>();
const icons = {
  Iniciales: UserRound,
  Luna: Moon,
  Flor: Flower2,
  Planeta: Orbit,
  Rayo: Zap,
  Montaña: Mountain,
};
</script>
<template>
  <span class="portrait" :data-avatar="avatar" aria-hidden="true">
    <template v-if="avatar === 'Iniciales' && name.trim()">{{
      name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => Array.from(s)[0])
        .join("")
        .toUpperCase()
    }}</template>
    <component v-else :is="icons[avatar]" style="width: 50%; height: 50%" />
  </span>
</template>
<style scoped>
.portrait {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-weight: 650;
  font-size: 12px;
  background: #e1dfff;
  color: #5148b9;
  padding: 0;
}
[data-avatar="Luna"] {
  background: #dae6ff;
  color: #3255aa;
}
[data-avatar="Flor"] {
  background: #ffdfec;
  color: #a13d6c;
}
[data-avatar="Planeta"] {
  background: #c9f3eb;
  color: #146d62;
}
[data-avatar="Rayo"] {
  background: #ffebc1;
  color: #925314;
}
[data-avatar="Montaña"] {
  background: #e2f1d3;
  color: #4b712b;
}
</style>
