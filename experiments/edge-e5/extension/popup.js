const arm = document.getElementById('arm');
const message = document.getElementById('message');
const status = document.getElementById('status');
arm.onclick = async () => {
  const text = message.value;
  if (!text.trim()) { status.textContent = 'Escribí un mensaje.'; return; }
  arm.disabled = true;
  try {
    const result = await chrome.runtime.sendMessage({type:'arm-once', confirmed:true, text});
    status.textContent = result?.status || 'Resultado incierto. No reintentar.';
    if (result?.status === 'ARMADO') window.close();
    else if (result?.status?.startsWith('NO ARMADO:') || result?.status === 'DESTINO NO ADMITIDO') arm.disabled = false;
  } catch { status.textContent = 'Resultado incierto. No reintentar.'; }
};
