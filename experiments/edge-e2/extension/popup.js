const confirm = document.getElementById('confirm');
const arm = document.getElementById('arm');
const status = document.getElementById('status');
confirm.onchange = () => { arm.disabled = !confirm.checked; };
arm.onclick = async () => {
  if (!confirm.checked) return;
  confirm.disabled = arm.disabled = true;
  try {
    const result = await chrome.runtime.sendMessage({type:'arm-once', confirmed:true});
    status.textContent = result?.status || 'Resultado incierto. No reintentar.';
    if (result?.status === 'ARMADO') window.close();
  } catch { status.textContent = 'Resultado incierto. No reintentar.'; }
};
