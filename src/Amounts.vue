<script setup lang="ts">
import { ref, watch } from "vue";
import Price from "./Price.vue";
import { money, totals } from "./cart";
const props = defineProps<{
  values: ReturnType<typeof totals>;
  promo: boolean;
  checkout?: boolean;
}>();
const shown = ref(props.values.total);
watch(
  () => props.values.total,
  (end, start, cleanup) => {
    if (
      document.documentElement.classList.contains("still") ||
      start === null ||
      end === null ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      shown.value = end;
      return;
    }
    const begin = performance.now();
    const from = shown.value ?? start;
    const duration = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--panel-time",
      ),
    );
    let frame = 0;
    function animate(time: number) {
      const progress = Math.min(1, Math.max(0, (time - begin) / duration));
      shown.value = end! + (from - end!) * (1 - progress) ** 3;
      if (progress < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    cleanup(() => cancelAnimationFrame(frame));
  },
);
</script>
<template>
  <div class="amounts">
    <div class="row">
      Subtotal<Price :value="values.subtotal" variant="summary" />
    </div>
    <div v-if="promo" class="row success">
      Descuento {{ promo ? "(100 %)" : ""
      }}<span v-if="values.discount === null">Aplicado</span
      ><Price v-else :value="values.discount" variant="summary" deduction />
    </div>
    <strong class="row" aria-live="polite"
      >{{ checkout && values.total === 0 ? "Importe a pagar:" : "Total" }}
      <span class="sr">{{ money(values.total) }}</span><Price
        aria-hidden="true"
        :key="String(promo)"
        class="amount"
        :value="shown"
        variant="total"
    /></strong>
  </div>
</template>
