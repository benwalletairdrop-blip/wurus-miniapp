
const button = document.querySelector("#mine-button");
const title = document.querySelector("#mining-title");
const copy = document.querySelector("#mining-copy");

button.addEventListener("click", () => {
  title.textContent = "Sesión de prueba iniciada";
  copy.textContent = "La interfaz está funcionando. La minería real se conectará cuando exista el backend.";
  button.textContent = "Demo activa";
  button.disabled = true;
  button.style.opacity = ".7";
});
