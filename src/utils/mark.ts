/** Resalta visualmente los [PLACEHOLDER…] y [PREU] dentro de un texto (devuelve HTML seguro: el texto viene de i18n propio). */
export const markPlaceholders = (txt: string) =>
  txt.replace(/\[((?:PLACEHOLDER|PREU)[^\]]*)\]/g, '<span class="ph">[$1]</span>');
export const isPlaceholder = (txt: string) => /\[(PLACEHOLDER|PREU)/.test(txt);
