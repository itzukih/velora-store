<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeft, Search, X, ArrowUpRight, SearchX } from "lucide-vue-next";
import { findProducts } from "./search";
import Price from "./Price.vue";
const route = useRoute(),
  router = useRouter();
const expanded = ref(false),
  query = ref(""),
  active = ref(-1);
const root = ref<HTMLElement>(),
  input = ref<HTMLInputElement>();
const results = computed(() => findProducts(query.value));
watch(query, () => (active.value = -1));
watch(
  () => route.fullPath,
  () => {
    close();
    query.value = String(route.query.q || "");
  },
  { immediate: true },
);
function close() {
  if (!expanded.value) return;
  expanded.value = false;
  active.value = -1;
  input.value?.blur();
}
function outside(e: Event) {
  if (!root.value?.contains(e.target as Node)) close();
}
onMounted(() => document.addEventListener("pointerdown", outside));
onUnmounted(() => document.removeEventListener("pointerdown", outside));
function exiting(el: Element) {
  el.removeAttribute("id");
  el.setAttribute("aria-hidden", "true");
}
function move(delta: number) {
  expanded.value = true;
  const count = results.value.length;
  if (!count) return;
  active.value =
    active.value < 0
      ? delta === 1
        ? 0
        : count - 1
      : (active.value + delta + count) % count;
  nextTick(() =>
    document
      .getElementById("match-" + active.value)
      ?.scrollIntoView({ block: "nearest" }),
  );
}
function choose(index: number) {
  const result = results.value[index];
  if (!result) return;
  close();
  query.value = "";
  router.push("/producto/" + result.slug);
}
function focusSearch() {
  input.value?.focus();
  expanded.value = true;
}
</script>
<template>
  <div
    ref="root"
    class="smart"
    role="search"
    :class="{ expanded }"
    @keydown.esc.prevent="close"
    @focusout="
      (e) => {
        if (e.relatedTarget && !root?.contains(e.relatedTarget as Node))
          close();
      }
    "
  >
    <Teleport to="body"
      ><Transition name="shade"
        ><div
          class="veil"
          v-if="expanded"
          @pointerdown.prevent="close" /></Transition
    ></Teleport>
    <div class="search">
      <button
        v-if="expanded"
        class="returnSearch"
        aria-label="Volver"
        @click="close"
      >
        <ArrowLeft :size="20" />
      </button>
      <button class="lens" aria-label="Buscar" @click="focusSearch">
        <Search :size="19" />
      </button>
      <input
        ref="input"
        role="combobox"
        aria-label="Buscar regalos"
        :aria-expanded="expanded"
        aria-autocomplete="list"
        aria-controls="matches"
        :aria-activedescendant="active >= 0 ? 'match-' + active : undefined"
        autocomplete="off"
        enterkeyhint="search"
        maxlength="100"
        placeholder="Buscar regalos..."
        v-model="query"
        @focus="expanded = true"
        @click="expanded = true"
        @input="expanded = true"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="choose(Math.max(active, 0))"
      />
      <button
        v-if="query"
        aria-label="Limpiar búsqueda"
        @click="
          query = '';
          focusSearch();
        "
      >
        <X :size="17" />
      </button>
    </div>
    <Transition name="results">
      <div v-if="expanded" class="suggestions">
        <strong class="searchLabel" role="status">{{
          query.trim() ? "Resultados (" + results.length + ")" : "Sugerencias"
        }}</strong>
        <TransitionGroup
          @before-leave="exiting"
          tag="div"
          name="match"
          id="matches"
          role="listbox"
          aria-label="Regalos"
        >
          <div
            v-for="(p, i) in results"
            :id="'match-' + i"
            :key="p.id"
            role="option"
            :aria-selected="active === i"
            class="suggestion"
            @mousedown.prevent
            @click="choose(i)"
          >
            <img :src="p.coverImage" alt="" />
            <div>
              <strong>{{ p.title }}</strong><small
                >{{ p.category
                }}<template v-if="p.price !== null">
                  · <Price :value="p.price" variant="search" /></template
              ></small>
            </div>
            <ArrowUpRight :size="18" />
          </div>
        </TransitionGroup>
        <div class="noResults center" v-if="!results.length">
          <SearchX />
          <h3>Sin resultados</h3>
          <p>Prueba con otro nombre o categoría.</p>
        </div>
        <RouterLink to="/catalogo" class="browse" @click="close"
          >Ver todo el catálogo <ArrowUpRight :size="16"
        /></RouterLink>
      </div>
    </Transition>
  </div>
</template>
