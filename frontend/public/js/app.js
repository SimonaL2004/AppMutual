const API_BASE = "http://localhost:4000";

// Detecta si es un dispositivo móvil
const isMobile = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || ('ontouchstart' in window);

// Llama al backend (solo ping)
async function pingBackend() {
  try { await fetch(`${API_BASE}/touch`, { method: "POST" }); } catch {}
}

// Copia al portapapeles el numero de telefono, esto sucede en las computadoras (si el navegador lo permite)
function copy(text) {
  navigator.clipboard?.writeText(text).catch(()=>{});
}

async function handleCall(label, phone) {
  await pingBackend();

  if (isMobile()) {
    // En móvil: abrir marcador
    window.location.href = `tel:${phone}`;
  } else {
    // En PC: no usar tel:, evitar el pop-up. Mostrar y copiar el número
    copy(phone);
    alert(`${label}\nNúmero: ${phone}\n\nDesde la PC no se puede llamar directo.\nEl número fue copiado al portapapeles.`);
  }
}

async function sendIntent(serviceCode){
    try {
        const post = await new Promise((ok, err) => 
        navigator.geolocation.getCurrentPosition(ok, err, { enableHighAccuracy:true, timeout:8000}));

        await fetch("http://localhost:4000/v1/call-intents", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                serviceCode,
                latitude: post.coords.latitude,
                longitude: post.coords.longitude,
                accuracy: post.coords.accuracy,
                timestamp: post.timestamp
            })
        });
    } catch(e) {
        console.warn("No se puede enviar/ obtener la ubicación", e);
    }
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector(".btn-pill.red")
    ?.addEventListener("click", (e)=>{ e.preventDefault(); handleCall("BOMBEROS", "+543472435238"); });
  document.querySelector(".btn-pill.gray")
    ?.addEventListener("click", (e)=>{ e.preventDefault(); handleCall("HOSPITAL", "+543472492200"); });
  document.querySelector(".btn-pill.blue")
    ?.addEventListener("click", (e)=>{ e.preventDefault(); handleCall("POLICIA", "+543472582112"); });
});
