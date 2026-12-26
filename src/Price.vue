<script setup lang="ts">
import { computed } from "vue";
import { currency, money } from "./cart";

type Variant =
  "product" | "catalog" | "search" | "cart" | "summary" | "total" | "history";
const props = defineProps<{
  value: number | null;
  variant: Variant;
  deduction?: boolean;
}>();

// Mantiene los separadores y el espacio de no separación de es-ES.
const parts = computed(() => {
  if (props.value === null) return [];
  return currency.formatToParts(props.value);
});
</script>

<template>
  <span v-if="value === null">{{ money(value) }}</span>
  <span v-else class="price" :class="'price--' + variant"
    ><template v-if="deduction && value">−</template
    ><template v-for="(part, index) in parts" :key="index"
      ><span v-if="part.type === 'currency'" class="price-symbol">{{
        part.value
      }}</span
      ><template v-else>{{ part.value }}</template></template
    ></span
  >
</template>

<style scoped>
.price {
  white-space: nowrap;
  font-variant-numeric: lining-nums tabular-nums;
  letter-spacing: -0.02em;
  font-weight: 560;
  line-height: 1.2;
}
.price-symbol {
  font-size: 0.8em;
  vertical-align: baseline;
  letter-spacing: normal;
}
.price--product {
  display: block;
  font-size: clamp(36px, 2.75vw, 40px);
  font-weight: 590;
  letter-spacing: -0.04em;
  line-height: 1.12;
  padding-block: 4px 6px;
}
.price--product .price-symbol {
  font-size: 0.68em;
  font-weight: 540;
}
.price--catalog,
.price--history {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.03em;
}
.price--search {
  font-size: 14px;
}
.price--cart {
  font-size: 16px;
}
.price--summary {
  font-size: 17px;
}
.price--total {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.035em;
}
@media (max-width: 760px) {
  .price--product {
    font-size: clamp(30px, 8vw, 34px);
    padding-block: 2px 4px;
  }
  .price--catalog,
  .price--history {
    font-size: 18px;
  }
  .price--cart {
    font-size: 15px;
  }
  .price--summary {
    font-size: 16px;
  }
  .price--total {
    font-size: 21px;
  }
}
</style>
