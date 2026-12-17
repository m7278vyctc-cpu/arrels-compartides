/**
 * Tarjeta regalo "Regala un noguer": se dibuja en un <canvas> (vista previa en vivo)
 * y se exporta a PDF A6 apaisado en el navegador (jsPDF, cargado solo al pulsar).
 */
type Texts = { to: string; defaultName: string; defaultMessage: string; footer: string; tagline: string };

const W = 1480, H = 1050; // A6 apaisado a ~254 ppp

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/); const lines: string[] = []; let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

export async function drawCard(canvas: HTMLCanvasElement, name: string, message: string, t: Texts, logo: HTMLImageElement) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);

  // Formas que se cruzan (tercer color)
  c.save();
  c.fillStyle = '#1DB4B7'; c.beginPath(); c.arc(W - 120, 140, 260, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4B5CF0'; c.beginPath(); c.arc(W - 330, 380, 170, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(W - 120, 140, 260, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#0A3BB0'; c.beginPath(); c.arc(W - 330, 380, 170, 0, Math.PI * 2); c.fill();
  c.restore();
  c.fillStyle = '#8CC63F'; c.beginPath(); c.arc(80, H + 20, 190, 0, Math.PI * 2); c.fill();

  // Logo + nombre del proyecto
  c.drawImage(logo, 90, 80, 210, 210);
  c.fillStyle = '#331C54'; c.font = '700 54px "DM Sans", sans-serif'; c.fillText('Arrels', 320, 170);
  c.fillStyle = '#0B7A7D'; c.fillText('Compartides', 320, 232);

  // Para
  c.fillStyle = '#0B7A7D'; c.font = '700 34px "Open Sans", sans-serif';
  c.fillText(t.to.toUpperCase(), 120, 470);
  c.fillStyle = '#331C54'; c.font = '600 120px Caveat, cursive';
  c.fillText((name || t.defaultName).slice(0, 28), 110, 590);

  // Mensaje
  c.fillStyle = '#5B4A75'; c.font = '400 40px "Open Sans", sans-serif';
  wrap(c, message || t.defaultMessage, W - 260).forEach((l, i) => c.fillText(l, 120, 680 + i * 56));

  // Pie
  c.fillStyle = '#E6F6F6'; c.fillRect(0, H - 120, W, 120);
  c.fillStyle = '#0A3BB0'; c.font = '700 36px "DM Sans", sans-serif'; c.fillText(t.footer, 300, H - 48);
  c.fillStyle = '#0B7A7D'; c.font = '600 44px Caveat, cursive';
  const tw = c.measureText(t.tagline).width; c.fillText(t.tagline, W - tw - 90, H - 46);
}

export function initGiftCard() {
  const root = document.querySelector<HTMLElement>('[data-giftcard]');
  if (!root) return;
  const t: Texts = JSON.parse(root.dataset.texts!);
  const canvas = root.querySelector('canvas')!;
  const form = document.getElementById(root.dataset.form!) as HTMLFormElement;
  const nameEl = form.querySelector<HTMLInputElement>('[name=destinatari]')!;
  const msgEl = form.querySelector<HTMLTextAreaElement>('[name=missatge_targeta]')!;
  const btn = root.querySelector<HTMLButtonElement>('[data-download]')!;
  let logo: HTMLImageElement | undefined;

  const render = async () => {
    logo ??= await loadImage(root.dataset.logo!);
    await Promise.all(['600 120px Caveat', '700 54px "DM Sans"', '400 40px "Open Sans"'].map((f) => document.fonts.load(f)));
    await drawCard(canvas, nameEl.value.trim(), msgEl.value.trim(), t, logo);
  };
  let timer: number | undefined;
  const queue = () => { clearTimeout(timer); timer = window.setTimeout(render, 120); };
  nameEl.addEventListener('input', queue);
  msgEl.addEventListener('input', queue);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { render(); o.disconnect(); } }).observe(root);

  btn.addEventListener('click', async () => {
    const label = btn.innerHTML;
    btn.disabled = true; btn.textContent = btn.dataset.generating!;
    try {
      await render();
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a6' });
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 148, 105);
      pdf.setProperties({ title: `Arrels Compartides · ${t.to} ${nameEl.value.trim()}` });
      const safe = (nameEl.value.trim() || 'regal').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      pdf.save(`${document.documentElement.lang === 'es' ? 'tarjeta-nogal' : 'targeta-noguer'}-${safe}.pdf`);
      (window as any).plausible?.('giftcard_download');
    } finally {
      btn.disabled = false; btn.innerHTML = label;
    }
  });
}
