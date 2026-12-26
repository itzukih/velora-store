<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  ArrowLeft,
  ChevronRight,
  UserRound,
  Package,
  LogOut,
  Trash2,
  Pencil,
  Settings2,
  ArrowRight,
  ShieldCheck,
} from "lucide-vue-next";
import { useOrders } from "./orders";
import { notify } from "./notice";
import Price from "./Price.vue";
defineProps<{ create?: boolean; list?: boolean }>();
const orders = useOrders(),
  router = useRouter(),
  route = useRoute();
import { useAccount, languages, type Details } from "./account";
import ProfileForm from "./ProfileForm.vue";
import Portrait from "./Portrait.vue";
import { onBeforeUnmount } from "vue";
const account = useAccount(),
  profile = computed(() => account.active);
const checkout = computed(() => route.query.volver === "/checkout");
const editing = ref(false),
  preferences = ref(false),
  modal = ref<HTMLDialogElement>(),
  error = ref("");
const issue = "No se pudieron guardar los cambios. Vuelve a intentarlo.";
let timer: number | undefined;
onBeforeUnmount(() => clearTimeout(timer));
function saved() {
  if (editing.value) {
    editing.value = false;
    notify("Perfil actualizado");
    return;
  }
  const id = profile.value?.id;
  timer = window.setTimeout(
    () => {
      if (profile.value?.id === id && route.path === "/account/create") {
        router.replace(checkout.value ? "/checkout" : "/account");
        notify("Cuenta creada");
      }
    },
    profile.value?.reduced ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 430,
  );
}
async function session(open: boolean) {
  if (!(await account.session(open))) {
    error.value = issue;
    return;
  }
  router.replace(open && checkout.value ? "/checkout" : "/account");
  notify(open ? "Sesión recuperada" : "Sesión cerrada");
}
async function change(fields: Partial<Details>, event: Event) {
  if (!profile.value) return;
  if (await account.edit(fields, profile.value)) {
    error.value = "";
    notify("Preferencias guardadas");
  } else {
    error.value = issue;
    const input = event.target as HTMLInputElement;
    if (input.type === "checkbox") input.checked = !input.checked;
    else input.value = profile.value?.language || "es-ES";
  }
}
async function erase() {
  if (!(await account.erase())) {
    error.value =
      "No se pudo eliminar la cuenta. Comprueba si hay un pedido en proceso.";
    return;
  }
  modal.value?.close();
  router.replace("/");
  notify("Cuenta eliminada");
}
</script>
<template>
  <div class="narrow accountPage">
    <RouterLink
      class="back"
      :to="checkout ? '/carrito' : list || create ? '/account' : '/'"
      ><ArrowLeft />{{
        checkout
          ? "Volver al carrito"
          : list || create
            ? "Volver a tu cuenta"
            : "Volver a la tienda"
      }}</RouterLink
    >
    <section v-if="create" class="box signup">
      <h1>Bienvenido a Velora</h1>
      <p>
        {{
          checkout
            ? "Crea tu cuenta para continuar con el pedido."
            : "Personaliza tu perfil en este navegador."
        }}
      </p>
      <ProfileForm :checkout="checkout" @saved="saved" />
    </section>
    <section v-else-if="!profile" class="box accountBox welcome">
      <span class="avatar"><UserRound /></span>
      <h1>Tu cuenta</h1>
      <p v-if="account.state === 'error'" role="alert">
        No se puede leer el perfil de este navegador.
      </p>
      <template v-else-if="account.exists"
        ><p>
          Sesión cerrada. Tu perfil y tus pedidos siguen guardados en este
          navegador.
        </p>
        <button class="btn" :disabled="account.saving" @click="session(true)">
          Recuperar sesión <ArrowRight :size="18" /></button
      ></template>
      <template v-else
        ><p>
          Crea una cuenta para confirmar tu pedido y consultar tus regalos.
        </p>
        <RouterLink class="btn" to="/account/create"
          >Crear cuenta <ArrowRight :size="18" /></RouterLink
      ></template>
    </section>
    <template v-else-if="list">
      <h1>Mis pedidos</h1>
      <p class="sub">{{ profile.name }} · @{{ profile.username }}</p>
      <section v-for="order in orders.mine" :key="order.id" class="box stack">
        <strong>Pedido {{ order.id }}</strong>
        <div class="row">
          <small>{{
            new Date(order.date).toLocaleDateString(profile.language, {
              dateStyle: "long",
            })
          }}</small><span class="badge">{{ order.status }}</span>
        </div>
        <div class="thumbs">
          <img
            v-for="gift in order.items"
            :key="gift.id"
            :src="gift.image"
            :alt="gift.name"
          />
        </div>
        <div class="row">
          <strong
            ><Price :value="order.amounts.total" variant="history" /></strong
          ><RouterLink class="btn" :to="'/account/orders/' + order.id"
            >Ver pedido <ChevronRight :size="17"
          /></RouterLink>
        </div>
      </section>
      <div class="box center" v-if="!orders.mine.length">
        <Package />
        <h3>Aún no tienes pedidos</h3>
        <p>Aquí encontrarás tus regalos cuando confirmes el pedido.</p>
        <RouterLink class="btn" to="/catalogo">Explorar regalos</RouterLink>
      </div>
    </template>
    <template v-else>
      <h1>Tu cuenta</h1>
      <div class="accountPanel box">
        <div class="identity">
          <Portrait
            class="avatar"
            :avatar="profile.avatar"
            :name="profile.name"
          />
          <div class="personal">
            <h2>{{ profile.name }}</h2>
            <span>@{{ profile.username }}</span>
          </div>
          <button
            class="editName"
            :aria-expanded="editing"
            @click="
              editing = !editing;
              preferences = false;
              error = '';
            "
          >
            <Pencil :size="16" />{{ editing ? "Cancelar" : "Editar perfil" }}
          </button>
        </div>
        <ProfileForm
          v-if="editing"
          class="editForm"
          :key="profile.updatedAt"
          :original="profile"
          @saved="saved"
        />
        <RouterLink class="accountRow" to="/account/orders"
          ><Package /> Mis pedidos
          <span>{{ orders.mine.length }}</span><ChevronRight
        /></RouterLink>
        <button
          class="accountRow"
          :aria-expanded="preferences"
          @click="
            preferences = !preferences;
            editing = false;
            error = '';
          "
        >
          <Settings2 />Preferencias<ChevronRight />
        </button>
        <div class="prefs" v-if="preferences">
          <label
            >Idioma de las fechas<select
              :disabled="account.saving"
              :value="profile.language"
              @change="
                (e) =>
                  change(
                    {
                      language: (e.target as HTMLSelectElement)
                        .value as Details['language'],
                    },
                    e,
                  )
              "
            >
              <option v-for="(label, key) in languages" :key="key" :value="key">
                {{ label }}
              </option>
            </select></label
          >
          <label
            v-for="(label, key) in {
              reduced: 'Reducir movimiento',
              notices: 'Avisos al añadir al carrito',
            }"
            :key="key"
            >{{ label
            }}<input
              type="checkbox"
              :disabled="account.saving"
              :checked="orders.profile?.[key]"
              @change="
                (e) =>
                  change({ [key]: (e.target as HTMLInputElement).checked }, e)
              "
          /></label>
        </div>
        <RouterLink class="accountRow" to="/privacidad"
          ><ShieldCheck />Información y privacidad<ChevronRight
        /></RouterLink>
      </div>
      <div class="sessionActions">
        <button :disabled="account.saving" @click="session(false)">
          <LogOut />Cerrar sesión</button
        ><button class="deleteLink" @click="modal?.showModal()">
          <Trash2 :size="16" />Eliminar cuenta
        </button>
      </div>
      <dialog
        class="giftDialog deleteModal"
        ref="modal"
        aria-labelledby="delete-title"
        @click.self="modal?.close()"
      >
        <div class="stack">
          <h2 id="delete-title">¿Eliminar tu cuenta?</h2>
          <p>
            Se eliminarán tu nombre, usuario, avatar, preferencias y el
            historial de pedidos de este navegador. No podrás recuperarlos. Si
            ya usaste el descuento, seguirá marcado como utilizado.
          </p>
          <button class="btn danger" :disabled="account.saving" @click="erase">
            Eliminar cuenta</button
          ><button autofocus @click="modal?.close()">Cancelar</button>
          <small v-if="error" role="alert">{{ error }}</small>
        </div>
      </dialog>
    </template>
    <p role="alert" v-if="error && !create && !modal?.open">{{ error }}</p>
    <p v-if="orders.broken" role="alert">No se pudo leer el historial local.</p>
  </div>
</template>

<style>
.accountPage:has(.signup) {
  max-width: 640px;
}
.accountPage .signup {
  padding: clamp(20px, 4vw, 36px);
  margin-top: 4px;
  animation: appear var(--content-time) var(--ease-out);
}
.signup h1 {
  font-size: clamp(26px, 3vw, 34px);
  margin: 0 0 6px;
  letter-spacing: -0.04em;
}
.signup p {
  margin: 0 0 24px;
  font-size: 15px;
}
.accountPage select {
  font: inherit;
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 9px;
  background: white;
  max-width: 100%;
}
.accountPage .prefs label {
  flex-wrap: wrap;
}
.accountPage .personal {
  flex: 1;
  min-width: 120px;
}
.personal span {
  display: block;
  color: var(--secondary);
  font-size: 14px;
  margin-top: 4px;
}
.identity .editName,
.sessionActions button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 550;
  padding: 12px;
  border-radius: 12px;
}
.identity .editName {
  background: white;
  color: #504abe;
  border: 1px solid #e6e3fc;
}
.sessionActions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  margin-top: -10px;
}
.sessionActions svg {
  width: 17px;
}
.identity .editName:hover,
.sessionActions button:hover {
  background: #eeedff;
}
.sessionActions .deleteLink:hover {
  background: #fff1f4;
}
@media (max-width: 520px) {
  .accountPage .prefs label {
    padding-left: 0;
  }
  .identity .editName {
    justify-content: center;
    width: 100%;
  }
  .sessionActions button {
    padding: 10px 4px;
    font-size: 13px;
  }
}
</style>
