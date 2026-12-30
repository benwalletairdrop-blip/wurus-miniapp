
const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
}

const button = document.querySelector("#mine-button");
const title = document.querySelector("#mining-title");
const caption = document.querySelector("#mining-caption");
const timer = document.querySelector("#timer");
const progress = document.querySelector("#progress");
const toast = document.querySelector("#toast");

let miningActive = false;
let remaining = 24 * 60 * 60;
let miningInterval = null;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [hours, minutes, secs]
    .map(value => String(value).padStart(2, "0"))
    .join(":");
}

function updateMining() {
  if (timer) timer.textContent = formatTime(remaining);

  if (progress) {
    const percentage = ((86400 - remaining) / 86400) * 100;
    progress.style.width = `${percentage}%`;
  }
}

button?.addEventListener("click", () => {
  if (miningActive) return;

  miningActive = true;

  if (title) title.textContent = "Sesión de prueba activa";
  if (caption) caption.textContent = "Temporizador de demostración en marcha";

  button.textContent = "Minería demo activa";
  button.disabled = true;

  showToast("¡Sesión de demostración iniciada!");

  miningInterval = setInterval(() => {
    if (remaining > 0) {
      remaining--;
      updateMining();
    } else {
      clearInterval(miningInterval);
      if (title) title.textContent = "Demo finalizada";
      if (caption) caption.textContent = "La sesión de prueba terminó";
    }
  }, 1000);
});

document.querySelectorAll("[data-tab]").forEach(item => {
  item.addEventListener("click", () => {
    const tab = item.dataset.tab;

    if (tab === "home") {
      showToast("Estás en el inicio de WURUS");
    } else {
      showToast(`${item.textContent.trim()} estará disponible próximamente`);
    }
  });
});

updateMining();
