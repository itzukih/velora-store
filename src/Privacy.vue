<script setup lang="ts">
import { ArrowLeft } from "lucide-vue-next";
const dev = import.meta.env.DEV ? "Restablecer datos de prueba" : "";
async function reset() {
  if (import.meta.env.DEV) (await import("./devReset")).resetDemo();
}
</script>
<template>
  <article class="narrow privacy">
    <RouterLink to="/account" class="back"><ArrowLeft />Tu cuenta</RouterLink>
    <h1>Información y privacidad</h1>
    <div class="box stack">
      <h2>Una experiencia privada</h2>
      <p>
        Velora Store es una tienda ficticia para presentar regalos. No realiza
        cobros ni compras. Los regalos se entregan por separado y las
        referencias no se pueden canjear.
      </p>
      <h2>Datos en este navegador</h2>
      <p>
        El nombre, el usuario, el avatar, las preferencias, el carrito y los
        pedidos se guardan en este navegador. Al cerrar sesión, se conservan.
        Cualquier persona con acceso al navegador puede recuperar la sesión sin
        contraseña.
      </p>
      <h2>Cómo borrar tus datos</h2>
      <p>
        Eliminar tu cuenta borra el perfil y los pedidos asociados. La cuenta
        nueva podrá usar el descuento. Los datos ajenos y el catálogo no se
        modifican.
      </p>
      <button v-if="dev" class="btn" @click="reset">{{ dev }}</button>
    </div>
  </article>
</template>
