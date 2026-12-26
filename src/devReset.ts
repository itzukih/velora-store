import {
  accountKey,
  legacyKey,
  historyKey,
  usedKey,
  discardReceipt,
} from "./account";
import { exclusive, pendingKey } from "./processing";
export async function resetDemo() {
  if (
    !import.meta.env.DEV ||
    !window.confirm(
      "¿Borrar los perfiles, pedidos, carrito y descuentos de prueba de Velora en este navegador?",
    )
  )
    return;
  await exclusive(() => {
    for (const key of [
      legacyKey,
      pendingKey,
      historyKey,
      usedKey,
      "velora-cart",
      accountKey,
    ])
      localStorage.removeItem(key);
    discardReceipt();
  });
  window.location.reload();
}
