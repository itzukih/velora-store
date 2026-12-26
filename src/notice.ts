import { ref } from "vue";
export const notice = ref("");
let timer: number;
export function notify(text: string) {
  clearTimeout(timer);
  notice.value = text;
  timer = window.setTimeout(() => (notice.value = ""), 2200);
}
