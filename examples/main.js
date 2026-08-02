import { initAll, NAMESPACE } from "../src/index.js";

const status = document.querySelector("#module-status");

if (status) {
  status.textContent = `ES Moduleを読み込みました。namespace: ${NAMESPACE}`;
}

const instances = initAll(document);
const getInstance = (element) => instances.find((instance) => instance.element === element) ?? null;

const dialog = document.querySelector('dialog[data-hjb="modal"]');
const openModal = document.querySelector("#open-modal");

if (dialog && openModal) {
  const modal = getInstance(dialog);
  openModal.addEventListener("click", () => modal.open());
}

const drawerDialog = document.querySelector('dialog[data-hjb="drawer"]');
const openDrawer = document.querySelector("#open-drawer");

if (drawerDialog && openDrawer) {
  const drawer = getInstance(drawerDialog);
  openDrawer.addEventListener("click", () => drawer.open());
}

const toastRegion = document.querySelector('[data-hjb="toast-region"]');
const showToast = document.querySelector("#show-toast");

if (toastRegion && showToast) {
  const notifications = getInstance(toastRegion);
  showToast.addEventListener("click", () => {
    notifications.show("保存しました", { tone: "success" });
  });
}
