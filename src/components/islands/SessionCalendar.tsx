/**
 * Calendario de sesiones (isla Preact).
 * Lee las sesiones de src/data/sessions.json (vía props) y emite el evento
 * `arrels:session` con la sesión elegida; el formulario de reserva lo escucha.
 * Accesible: los días son botones con etiqueta completa; flechas para moverse entre días con sesión.
 */
import { useMemo, useState, useRef, useEffect } from 'preact/hooks';

export type Session = {
  id: string; date: string; start: string; end: string;
  capacity: number; booked: number; status: string; calLink?: string;
};
type Strings = Record<string, any>;
type Props = { sessions: Session[]; t: Strings; lang: string; calcomUser?: string; example?: boolean; exampleText?: string };

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const remaining = (s: Session) => Math.max(0, s.capacity - s.booked);
const fmt = (t: string, n: number) => t.replace('{n}', String(n));

function availability(s: Session): 'open' | 'last' | 'full' | 'cancelled' {
  if (s.status !== 'oberta') return 'cancelled';
  const r = remaining(s);
  if (r === 0) return 'full';
  if (r <= 3) return 'last';
  return 'open';
}

export default function SessionCalendar({ sessions, t, lang, calcomUser, example, exampleText }: Props) {
  const todayKey = toKey(new Date());
  const future = useMemo(() => sessions.filter((s) => s.date >= todayKey).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)), [sessions]);
  const byDay = useMemo(() => {
    const m = new Map<string, Session[]>();
    future.forEach((s) => m.set(s.date, [...(m.get(s.date) ?? []), s]));
    return m;
  }, [future]);
  const months = useMemo(() => [...new Set(future.map((s) => s.date.slice(0, 7)))], [future]);
  const [monthIdx, setMonthIdx] = useState(0);
  const firstOpenDay = future.find((s) => availability(s) === 'open' || availability(s) === 'last')?.date ?? future[0]?.date;
  const [day, setDay] = useState<string | undefined>(firstOpenDay);
  const [chosen, setChosen] = useState<string | undefined>();
  const [cal, setCal] = useState<string | undefined>();
  const gridRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => { if (cal) dialogRef.current?.showModal(); }, [cal]);

  if (!future.length) {
    return (
      <div class="rounded-lg border-2 border-dashed border-turquesa bg-turquesa-50 p-8 text-center">
        <p class="font-display text-h3 font-bold">{t.noSessions}</p>
        <p class="mt-2 text-lila-soft">{t.noSessionsText}</p>
        <a href="#avisam" class="mt-6 inline-flex min-h-11 items-center rounded-full bg-blau px-5 font-display font-bold text-white no-underline hover:text-white">{t.waitlist}</a>
      </div>
    );
  }

  const [y, m] = months[monthIdx].split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const offset = (first.getDay() + 6) % 7; // lunes = 0
  const daysInMonth = new Date(y, m, 0).getDate();
  const monthName = first.toLocaleDateString(lang, { month: 'long', year: 'numeric' });
  const longDate = (key: string) => new Date(`${key}T12:00`).toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });

  const dayBest = (key: string) => {
    const list = byDay.get(key) ?? [];
    const av = list.map(availability);
    if (av.includes('open')) return 'open';
    if (av.includes('last')) return 'last';
    if (av.includes('full')) return 'full';
    return 'cancelled';
  };

  const sessionDays = [...byDay.keys()].filter((k) => k.startsWith(months[monthIdx]));
  const onKey = (e: KeyboardEvent, key: string) => {
    const i = sessionDays.indexOf(key);
    let next: string | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = sessionDays[i + 1];
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = sessionDays[i - 1];
    if (e.key === 'Home') next = sessionDays[0];
    if (e.key === 'End') next = sessionDays[sessionDays.length - 1];
    if (next) {
      e.preventDefault();
      setDay(next);
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus();
    }
  };

  const choose = (s: Session) => {
    setChosen(s.id);
    window.dispatchEvent(new CustomEvent('arrels:session', { detail: { id: s.id, remaining: remaining(s), full: remaining(s) === 0 } }));
    (window as any).plausible?.('session_selected', { props: { session: s.id } });
  };

  const dot = { open: 'bg-verd', last: 'bg-[#E0A21B]', full: 'bg-lila-soft', cancelled: 'bg-linia' } as const;

  return (
    <div class="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      {/* Mes */}
      <div class="rounded-lg border border-linia bg-white p-5 sm:p-6">
        {example && (
          <p class="mb-4 flex items-start gap-2 rounded-md border border-dashed border-[#c99a2e] bg-[#fff4d6] p-3 text-sm font-semibold text-[#6b4a00]">
            <span aria-hidden="true">ⓘ</span>{exampleText}
          </p>
        )}
        <div class="flex items-center justify-between">
          <h3 class="font-display text-h3 font-bold first-letter:uppercase" id="cal-month" aria-live="polite">{monthName}</h3>
          {months.length > 1 && (
            <div class="flex gap-2">
              <button type="button" class="grid size-11 place-items-center rounded-full border-2 border-linia disabled:opacity-40" aria-label={t.prev} disabled={monthIdx === 0} onClick={() => setMonthIdx(monthIdx - 1)}>‹</button>
              <button type="button" class="grid size-11 place-items-center rounded-full border-2 border-linia disabled:opacity-40" aria-label={t.next} disabled={monthIdx === months.length - 1} onClick={() => setMonthIdx(monthIdx + 1)}>›</button>
            </div>
          )}
        </div>
        <div class="mt-4 grid grid-cols-7 gap-1 text-center text-sm font-bold text-lila-soft" aria-hidden="true">
          {t.weekdays.map((w: string) => <span class="py-1">{w}</span>)}
        </div>
        <div ref={gridRef} role="group" aria-labelledby="cal-month" class="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: offset }).map(() => <span />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const key = `${months[monthIdx]}-${pad(i + 1)}`;
            const has = byDay.has(key);
            if (!has) return <span class="grid aspect-square place-items-center rounded-md text-lila-soft/60">{i + 1}</span>;
            const best = dayBest(key);
            const selected = day === key;
            const count = byDay.get(key)!.length;
            return (
              <button
                type="button"
                data-day={key}
                tabIndex={selected || (!sessionDays.includes(day ?? '') && key === sessionDays[0]) ? 0 : -1}
                aria-pressed={selected}
                aria-label={`${longDate(key)}: ${count} ${count > 1 ? 'sessions' : 'sessió'}, ${best === 'open' ? t.legendOpen : best === 'last' ? t.legendLast : t.legendFull}`}
                onClick={() => setDay(key)}
                onKeyDown={(e) => onKey(e as unknown as KeyboardEvent, key)}
                class={`relative grid aspect-square place-items-center rounded-md font-display text-lg font-bold transition-colors ${selected ? 'bg-blau text-white' : best === 'full' || best === 'cancelled' ? 'bg-fons text-lila-soft' : 'bg-turquesa-50 text-lila hover:bg-turquesa'}`}
              >
                {i + 1}
                <span aria-hidden="true" class={`absolute bottom-1.5 size-1.5 rounded-full ${selected ? 'bg-white' : dot[best]}`} />
              </button>
            );
          })}
        </div>
        <ul class="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-lila-soft" aria-label="Llegenda">
          <li class="flex items-center gap-2"><span class={`size-2.5 rounded-full ${dot.open}`} />{t.legendOpen}</li>
          <li class="flex items-center gap-2"><span class={`size-2.5 rounded-full ${dot.last}`} />{t.legendLast}</li>
          <li class="flex items-center gap-2"><span class={`size-2.5 rounded-full ${dot.full}`} />{t.legendFull}</li>
        </ul>
      </div>

      {/* Sesiones del día */}
      <div aria-live="polite">
        {!day ? <p class="text-lila-soft">{t.pickDay}</p> : (
          <>
            <h3 class="font-display text-h3 font-bold first-letter:uppercase">{t.sessionsOn} {longDate(day)}</h3>
            <ul class="mt-4 flex flex-col gap-3">
              {(byDay.get(day) ?? []).map((s) => {
                const av = availability(s), r = remaining(s), isChosen = chosen === s.id;
                const badge = av === 'cancelled' ? t.cancelled : av === 'full' ? t.full : r === 1 ? t.lastOne : av === 'last' ? fmt(t.last, r) : fmt(t.left, r);
                const badgeCls = av === 'open' ? 'bg-verd-50 text-verd-text' : av === 'last' ? 'bg-[#fdecea] text-error' : 'bg-fons text-lila-soft';
                return (
                  <li class={`rounded-md border-2 bg-white p-4 transition-colors ${isChosen ? 'border-blau bg-blau-50' : 'border-linia'}`}>
                    <div class="flex flex-wrap items-center justify-between gap-3">
                      <p class="font-display text-xl font-bold tabular-nums">{s.start} – {s.end}</p>
                      <span class={`rounded-full px-3 py-1 text-sm font-bold ${badgeCls}`}>{badge}</span>
                    </div>
                    {av !== 'cancelled' && (
                      <div class="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={() => choose(s)} aria-pressed={isChosen}
                          class={`inline-flex min-h-11 items-center rounded-full px-5 font-display font-bold ${av === 'full' ? 'border-2 border-blau text-blau' : 'bg-blau text-white hover:bg-blau-hover'}`}>
                          {isChosen ? `✓ ${t.selected}` : av === 'full' ? t.waitlist : t.select}
                        </button>
                        {calcomUser && s.calLink && av !== 'full' && (
                          <button type="button" onClick={() => setCal(s.calLink)} class="inline-flex min-h-11 items-center rounded-full bg-turquesa px-5 font-display font-bold text-lila hover:bg-turquesa-hover">{t.calcom}</button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {cal && (
        <dialog ref={dialogRef} onClose={() => setCal(undefined)} class="m-auto w-[min(56rem,95vw)] rounded-lg p-0 backdrop:bg-lila/60">
          <div class="flex justify-end border-b border-linia p-2">
            <button type="button" onClick={() => dialogRef.current?.close()} class="min-h-11 rounded-full px-4 font-bold">{t.calcomClose} ✕</button>
          </div>
          <iframe title={t.calcom} src={`https://cal.com/${cal}?embed=true&locale=${lang}`} class="h-[80vh] w-full" loading="lazy" />
        </dialog>
      )}
    </div>
  );
}
