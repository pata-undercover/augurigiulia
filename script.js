const modulo = document.getElementById("modulo");
const messaggio = document.getElementById("messaggio");
const entra = document.getElementById("entra");

function daBase64(testo) {
  return Uint8Array.from(atob(testo), (c) => c.charCodeAt(0));
}


function normalizza(password) {
  return password.normalize("NFC").toLowerCase().replace(/\s+/g, "");
}

async function decifra(password) {
  const base = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(normalizza(password)), "PBKDF2", false, ["deriveKey"]
  );
  const chiave = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: daBase64(SEGRETO.salt), iterations: SEGRETO.iterazioni },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
  );
  const dati = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: daBase64(SEGRETO.iv) }, chiave, daBase64(SEGRETO.dati)
  );
  return JSON.parse(new TextDecoder().decode(dati));
}

function mostra(segreto) {
  const sorpresa = document.getElementById("sorpresa");
  sorpresa.innerHTML = segreto.html;

  const pdf = new Blob([daBase64(segreto.pdf)], { type: "application/pdf" });
  const link = sorpresa.querySelector("#biglietto");
  link.href = URL.createObjectURL(pdf);
  link.download = segreto.nomePdf;

  document.getElementById("ingresso").hidden = true;
  sorpresa.hidden = false;
  document.title = "~ per te ~";
  window.scrollTo(0, 0);
}

modulo.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  if (typeof SEGRETO === "undefined" || !window.crypto?.subtle) {
    messaggio.textContent = "Qualcosa non si è caricato: ricarica la pagina (con https).";
    return;
  }

  entra.disabled = true;
  messaggio.textContent = "Controllo in corso...";

  let segreto;
  try {
    segreto = await decifra(document.getElementById("password").value);
  } catch {
    messaggio.textContent = "Password errata. Riprova!";
    entra.disabled = false;
    return;
  }
  mostra(segreto);
});
