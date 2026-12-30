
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
const main = document.querySelector(".app-shell");
const nav = document.querySelector(".bottom-nav");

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
  if (caption) {
    caption.textContent = "Temporizador de demostración en marcha";
  }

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

// Crear pantalla de referidos
const featureView = document.createElement("section");
featureView.id = "feature-view";
featureView.style.display = "none";
featureView.style.marginTop = "20px";

if (nav && main) {
  main.insertBefore(featureView, nav);
}

const homeSections = [
  document.querySelector(".welcome"),
  document.querySelector(".balance"),
  document.querySelector(".mining-panel"),
  document.querySelector(".quick-grid"),
  document.querySelector(".ad-placeholder")
];

function showHome() {
  homeSections.forEach(section => {
    if (section) section.style.display = "";
  });

  featureView.style.display = "none";
}

function showReferrals() {
  homeSections.forEach(section => {
    if (section) section.style.display = "none";
  });

  featureView.style.display = "block";

  const user = tg?.initDataUnsafe?.user;
  const referralLink = user?.id
    ? `https://t.me/WurusMiningBot?startapp=ref_${user.id}`
    : "";

  featureView.innerHTML = `
    <div class="panel">
      <p class="eyebrow">WURUS COMMUNITY</p>
      <h2>Invitá amigos.</h2>
      <p class="muted">
        Compartí WURUS y ayudanos a construir la comunidad.
      </p>

      <div class="balance panel" style="margin-top:20px;">
        <div>
          <p class="muted">TUS REFERIDOS</p>
          <div class="balance-value">
            <strong>0</strong>
            <span>AMIGOS</span>
          </div>
          <p class="subtle">Contador de demostración</p>
        </div>
        <div class="coin">W</div>
      </div>

      <p class="eyebrow" style="margin-top:24px;">
        TU ENLACE PERSONAL
      </p>

      <div style="
        padding:14px;
        background:#101512;
        border:1px solid #29352e;
        border-radius:12px;
        overflow-wrap:anywhere;
        font-size:12px;
        color:#b8c5ba;
      ">
        ${referralLink || "Abrí WURUS desde Telegram para generar tu enlace."}
      </div>

      <button class="primary" id="copy-referral"
        style="width:100%;margin-top:14px;"
        ${referralLink ? "" : "disabled"}>
        Copiar enlace ↗
      </button>

      <button class="primary" id="share-referral"
        style="width:100%;margin-top:10px;"
        ${referralLink ? "" : "disabled"}>
        Compartir por Telegram
      </button>

      <div style="
        margin-top:22px;
        padding:14px;
        border:1px solid #29352e;
        border-radius:12px;
      ">
        <strong>¿Cómo funciona?</strong>
        <p class="muted" style="margin-top:8px;">
          1. Copiá tu enlace personal.
        </p>
        <p class="muted">
          2. Compartilo con tus amigos.
        </p>
        <p class="muted">
          3. Cuando se registren, podremos contabilizar tus invitaciones.
        </p>
      </div>

      <p class="fine-print" style="margin-top:18px;">
        Los referidos y las recompensas reales se activarán al conectar
        el sistema de usuarios.
      </p>

      <button id="back-home" class="quick-card"
        style="width:100%;margin-top:14px;">
        ← Volver al inicio
      </button>
    </div>
  `;

  document.querySelector("#copy-referral")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      showToast("¡Enlace copiado!");
    } catch {
      showToast("No se pudo copiar. Mantené pulsado el enlace.");
    }
  });

  document.querySelector("#share-referral")?.addEventListener("click", () => {
    const shareUrl =
      "https://t.me/share/url?url=" +
      encodeURIComponent(referralLink) +
      "&text=" +
      encodeURIComponent("¡Sumate a WURUS!");

    if (tg?.openTelegramLink) {
      tg.openTelegramLink(shareUrl);
    } else {
      window.open(shareUrl, "_blank");
    }
  });

  document.querySelector("#back-home")?.addEventListener("click", showHome);
}

// Navegación
document.querySelectorAll("[data-tab]").forEach(item => {
  item.addEventListener("click", () => {
    const tab = item.dataset.tab;

    if (tab === "referrals") {
      showReferrals();
      return;
    }

    showHome();

    if (tab === "home") {
      showToast("Estás en el inicio de WURUS");
    } else {
      showToast("Esta sección estará disponible próximamente");
    }
  });
});

updateMining();
