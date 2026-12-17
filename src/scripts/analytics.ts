/**
 * Analítica (Plausible, sin cookies). Si no está cargado, no hace nada.
 * Cualquier elemento con data-track="evento" envía el evento al hacer clic.
 * Opcional: data-track-props='{"modalitat":"regal"}'
 */
declare global {
  interface Window { plausible?: (e: string, o?: { props?: Record<string, string> }) => void }
}

export function track(event: string, props?: Record<string, string>) {
  try { window.plausible?.(event, props ? { props } : undefined); } catch { /* noop */ }
  if (import.meta.env.DEV) console.debug('[track]', event, props ?? '');
}

export function initClickTracking() {
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]:not(form)');
    if (!el) return;
    let props: Record<string, string> | undefined;
    try { props = el.dataset.trackProps ? JSON.parse(el.dataset.trackProps) : undefined; } catch { /* noop */ }
    track(el.dataset.track!, props);
  });
}
