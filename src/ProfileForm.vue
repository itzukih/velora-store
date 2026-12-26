<script setup lang="ts">
import { reactive, ref, computed } from "vue";
import { ArrowRight, Check } from "lucide-vue-next";
import {
  avatars,
  defaults,
  languages,
  suggest,
  useAccount,
  validDisplay,
  validUsername,
  type Profile,
} from "./account";
import Portrait from "./Portrait.vue";
const props = defineProps<{ original?: Profile; checkout?: boolean }>();
const emit = defineEmits<{ saved: [] }>();
const account = useAccount();
const { name, username, avatar, language, reduced, notices } =
  props.original ?? defaults();
const form = reactive({ name, username, avatar, language, reduced, notices });
let manual = !!props.original;
const submitted = ref(false),
  busy = ref(false),
  done = ref(false),
  error = ref("");
const clean = computed(() => form.name.trim().replace(/\s+/g, " "));
const badName = computed(() => submitted.value && !validDisplay(clean.value));
const badUser = computed(
  () => submitted.value && !badName.value && !validUsername(form.username),
);
async function submit() {
  submitted.value = true;
  if (busy.value || badName.value || badUser.value) return;
  busy.value = true;
  const fields = { ...form, name: clean.value };
  const ok = props.original
    ? await account.edit(fields, props.original)
    : await account.create(fields);
  if (!ok) {
    error.value =
      "No se pudieron guardar los cambios. Revisa la cuenta e inténtalo de nuevo.";
    busy.value = false;
    return;
  }
  done.value = true;
  emit("saved");
}
</script>
<template>
  <form
    class="profileForm"
    novalidate
    autocomplete="off"
    @submit.prevent="submit"
  >
    <fieldset :disabled="busy">
      <legend>Elige tu avatar</legend>
      <div class="choices">
        <label v-for="icon in avatars" :key="icon" :title="icon"
          ><input
            type="radio"
            name="avatar"
            :aria-label="icon"
            v-model="form.avatar"
            :value="icon" /><Portrait :avatar="icon" :name="form.name"
        /></label>
      </div>
    </fieldset>
    <div class="fields">
      <div>
        <label for="name">Nombre visible</label>
        <input
          id="name"
          v-model="form.name"
          required
          maxlength="36"
          placeholder="Tu nombre o alias"
          :disabled="busy"
          :aria-invalid="badName"
          :aria-describedby="badName ? 'invalidName' : undefined"
          @input="
            (e) => {
              if (!manual)
                form.username = suggest((e.target as HTMLInputElement).value);
            }
          "
        />
        <small id="invalidName" role="alert" v-if="badName"
          >Escribe un nombre o alias válido, sin correo electrónico.</small
        >
      </div>
      <div>
        <label for="username">Nombre de usuario</label>
        <div class="handle">
          <input
            id="username"
            required
            v-model="form.username"
            :disabled="busy"
            autocapitalize="none"
            spellcheck="false"
            placeholder="usuario"
            @input="manual = true"
            :aria-invalid="badUser"
            aria-describedby="rules"
          />
        </div>
        <small id="rules" :role="badUser ? 'alert' : undefined"
          >De 3 a 24 caracteres. Empieza con una letra. Usa minúsculas (a–z),
          números o guion bajo.</small
        >
      </div>
    </div>
    <template v-if="!original">
      <label class="choice"
        >Idioma de las fechas<select v-model="form.language" :disabled="busy">
          <option v-for="(label, key) in languages" :key="key" :value="key">
            {{ label }}
          </option>
        </select></label
      >
      <label class="choice"
        >Reducir movimiento<input
          type="checkbox"
          v-model="form.reduced"
          :disabled="busy"
      /></label>
    </template>
    <small role="alert" v-if="error">{{ error }}</small>
    <button class="btn" :disabled="busy || !clean" :class="{ created: done }">
      <template v-if="done"
        ><Check />
        {{ original ? "Cambios guardados" : "Cuenta creada" }}</template
      >
      <template v-else
        >{{
          original
            ? "Guardar cambios"
            : checkout
              ? "Crear cuenta y continuar"
              : "Crear cuenta"
        }}<ArrowRight :size="18"
      /></template>
    </button>
  </form>
</template>
<style scoped>
.profileForm {
  display: grid;
  gap: 18px;
  text-align: left;
  font-size: 14px;
  font-weight: 540;
}
fieldset {
  padding: 0;
  border: 0;
  margin: 0;
  min-width: 0;
}
legend {
  padding: 0;
}
.choices,
.choice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}
.choices {
  margin: 14px 3px 4px;
  max-width: 372px;
}
.choices label {
  cursor: pointer;
  position: relative;
}
.choices input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  margin: 0;
}
.choices .portrait {
  width: clamp(32px, 9vw, 46px);
  height: auto;
  aspect-ratio: 1;
  font-size: 14px;
  transition:
    box-shadow var(--control-time),
    transform var(--control-time);
  pointer-events: none;
  vertical-align: middle;
}
.choices label:hover .portrait {
  transform: translateY(-2px);
}
.choices input:checked + .portrait {
  box-shadow:
    0 0 0 3px white,
    0 0 0 5px var(--blue);
}
.choices input:focus-visible + .portrait {
  outline: 2px solid var(--ink);
  outline-offset: 6px;
}
.fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  border-bottom: 1px solid var(--line);
  padding-bottom: 18px;
}
.fields input {
  font-size: 16px;
  width: 100%;
  border: 1px solid #dcdce7;
  background: #fcfcfe;
  border-radius: 12px;
  padding: 12px 13px;
  margin-top: 8px;
}
.fields input:focus {
  outline: none;
  border-color: var(--blue);
  box-shadow: 0 0 0 3px #6260ea21;
}
.fields input[aria-invalid="true"] {
  border-color: #b13852;
}
.handle {
  position: relative;
}
.handle:before {
  content: "@";
  position: absolute;
  left: 12px;
  top: 21px;
  color: var(--secondary);
}
.handle input {
  padding-left: 32px;
}
small {
  font-size: 12px;
  display: block;
  margin: 7px 0 0;
  text-align: left;
  font-weight: 420;
  color: var(--secondary);
  line-height: 1.45;
}
small[role="alert"] {
  color: #a52b40;
}
.choice input {
  width: 19px;
  height: 19px;
  accent-color: var(--blue);
}
.profileForm .btn {
  width: 100%;
  margin-top: 4px;
}
.created:disabled {
  background: #e8f7ef;
  color: #176046;
  animation: appear var(--control-time);
}
@media (max-width: 600px) {
  .fields {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .profileForm {
    gap: 15px;
  }
}
</style>
