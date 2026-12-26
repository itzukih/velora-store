<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue";
import { RefreshCw } from "lucide-vue-next";
import { remaining, type Pending } from "./processing";
const props = defineProps<{ operation: Pending; error: string }>();
defineEmits<{ retry: [] }>();
const screen = ref<HTMLElement>(),
  retry = ref<HTMLButtonElement>();
const progress = ref(0);
let timer: number;
function update() {
  progress.value = Math.round(
    100 * (1 - remaining(props.operation) / props.operation.duration),
  );
  if (progress.value >= 100) clearInterval(timer);
}
watch(
  () => props.error,
  (error) => (error ? retry.value?.focus() : screen.value?.focus()),
  { flush: "post" },
);
onMounted(() => {
  screen.value?.focus({ preventScroll: true });
  timer = window.setInterval(update, 100);
  update();
});
onUnmounted(() => clearInterval(timer));
</script>
<template>
  <section
    class="processing"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    aria-labelledby="processTitle"
    ref="screen"
    @keydown.tab.prevent="retry?.focus()"
    :class="{ issue: error }"
  >
    <div class="processContent">
      <div class="orbit" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="56" />
          <circle
            cx="60"
            cy="60"
            r="56"
            pathLength="100"
            stroke-dasharray="27 73"
          /></svg
        ><img src="/velora.svg" alt="" />
      </div>
      <template v-if="!error">
        <div role="status" aria-live="polite">
          <h1 id="processTitle">Procesando tu pedido</h1>
          <p>Estamos preparando la confirmación de tu pedido.</p>
        </div>
        <div
          class="track"
          role="progressbar"
          aria-label="Progreso del pedido"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div :style="{ transform: 'scaleX(' + progress / 100 + ')' }"></div>
        </div>
        <small>Esto puede tardar unos segundos.</small>
      </template>
      <template v-else>
        <h1 id="processTitle">Confirmación pendiente</h1>
        <p role="alert">{{ error }}</p>
        <button ref="retry" class="btn" @click="$emit('retry')">
          <RefreshCw :size="17" />Reintentar
        </button>
      </template>
    </div>
  </section>
</template>
