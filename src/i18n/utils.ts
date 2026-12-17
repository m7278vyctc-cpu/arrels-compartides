import ca from './ca.json';

export type Lang = 'ca' | 'es';
export const languages: Record<Lang, string> = { ca: 'Català', es: 'Castellano' };
export const defaultLang: Lang = 'ca';

// es.json se añade en la fase 5; mientras tanto, cae a catalán.
const dictionaries: Record<Lang, typeof ca> = { ca, es: ca };

export function getLangFromUrl(url: URL): Lang {
  const [, seg] = url.pathname.split('/');
  return seg === 'es' ? 'es' : 'ca';
}

export function useTranslations(lang: Lang) {
  return dictionaries[lang];
}

/** Ruta equivalente en el otro idioma (mapa explícito para slugs traducidos). */
const routeMap: Record<string, string> = {
  '/ca/': '/es/',
  '/ca/el-projecte/': '/es/el-proyecto/',
  '/ca/lexperiencia/': '/es/la-experiencia/',
  '/ca/apadrina-un-noguer/': '/es/apadrina-un-nogal/',
  '/ca/col-labora/': '/es/colabora/',
  '/ca/contacte/': '/es/contacto/',
  '/ca/avis-legal/': '/es/aviso-legal/',
  '/ca/privacitat/': '/es/privacidad/',
  '/ca/cookies/': '/es/cookies/',
};
const reverseMap = Object.fromEntries(Object.entries(routeMap).map(([a, b]) => [b, a]));

export function alternatePath(pathname: string, target: Lang): string {
  const p = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (target === 'es') return routeMap[p] ?? '/es/';
  return reverseMap[p] ?? '/ca/';
}
