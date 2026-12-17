/**
 * Gestión común de formularios (reserva, padrinaje, colabora, contacto, receta, avísame).
 *  - Validación accesible: mensajes en el <p id="f-…-error"> de cada campo, foco al primer error.
 *  - Honeypot: si "botcheck" tiene valor, se descarta en silencio.
 *  - Envío a Web3Forms (o al endpoint de data-endpoint). Sin clave → modo de prueba.
 *  - Evento de analítica: data-track en el <form>.
 *
 * Marcado esperado: <form data-form data-track="lead_recipe_submitted" data-key="web3forms|brevo" ...>
 */
import { track } from './analytics';

type Msgs = { required: string; email: string; consent: string; sending: string; error: string; demo: string };

const WEB3FORMS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY as string | undefined;
const LEAD_ENDPOINT = import.meta.env.PUBLIC_LEAD_ENDPOINT as string | undefined;

function setError(field: HTMLElement, msg: string | null) {
  const control = field.querySelector<HTMLInputElement>('input:not([type=radio]), select, textarea');
  const err = control ? document.getElementById(`${control.id}-error`) : null;
  if (!control || !err) return;
  const text = err.querySelector('[data-error-text]');
  if (msg) {
    control.setAttribute('aria-invalid', 'true');
    control.classList.add('border-error');
    if (text) text.textContent = msg;
    err.classList.remove('hidden');
  } else {
    control.removeAttribute('aria-invalid');
    control.classList.remove('border-error');
    err.classList.add('hidden');
  }
}

function validateField(field: HTMLElement, m: Msgs): boolean {
  const c = field.querySelector<HTMLInputElement>('input:not([type=radio]), select, textarea');
  if (!c || c.disabled) return true;
  let msg: string | null = null;
  if (c.type === 'checkbox') {
    if (c.required && !c.checked) msg = c.name === 'privacitat' ? m.consent : m.required;
  } else if (c.required && !c.value.trim()) msg = m.required;
  else if (c.type === 'email' && c.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value)) msg = m.email;
  setError(field, msg);
  return !msg;
}

export function initForms(m: Msgs) {
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
    form.noValidate = true;
    const fields = [...form.querySelectorAll<HTMLElement>('[data-field]')];
    const status = form.querySelector<HTMLElement>('[data-status]');
    const submit = form.querySelector<HTMLButtonElement>('[type=submit]');

    // Campos condicionales: <div data-show-if="nom=valor|valor2"> (se desactivan cuando están ocultos)
    const conditionals = [...form.querySelectorAll<HTMLElement>('[data-show-if]')];
    const syncConditionals = () => {
      conditionals.forEach((el) => {
        const [name, values] = el.dataset.showIf!.split('=');
        const ctrl = form.elements.namedItem(name) as RadioNodeList | HTMLSelectElement | null;
        const val = ctrl ? (ctrl as HTMLSelectElement).value : '';
        const show = values.split('|').includes(val);
        el.hidden = !show;
        el.querySelectorAll<HTMLInputElement>('input, select, textarea').forEach((c) => (c.disabled = !show));
      });
      // Texto del botón según la opción (data-label-<valor>)
      if (submit?.dataset.labelFor) {
        const ctrl = form.elements.namedItem(submit.dataset.labelFor) as RadioNodeList | null;
        const label = ctrl && submit.dataset[`label${ctrl.value.charAt(0).toUpperCase()}${ctrl.value.slice(1)}`];
        const span = submit.querySelector('[data-label]');
        if (label && span) span.textContent = label;
      }
    };
    if (conditionals.length || submit?.dataset.labelFor) {
      form.addEventListener('change', syncConditionals);
      syncConditionals();
    }

    // Re-valida mientras se escribe si el campo ya mostraba error (evita saltos de maquetación al salir del campo)
    fields.forEach((f) => {
      const revalidate = () => { if (f.querySelector('[aria-invalid=true]')) validateField(f, m); };
      f.addEventListener('input', revalidate);
      f.addEventListener('change', revalidate);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = fields.map((f) => validateField(f, m)).every(Boolean);
      if (!ok) {
        form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
        return;
      }
      const data = new FormData(form);
      if (data.get('botcheck')) return; // bot

      const showStatus = (kind: 'ok' | 'error' | 'info', text: string) => {
        if (!status) return;
        status.hidden = false;
        status.dataset.kind = kind;
        status.querySelector('[data-status-text]')!.textContent = text;
        status.focus();
      };

      const label = submit?.innerHTML;
      if (submit) { submit.disabled = true; submit.textContent = m.sending; }

      try {
        const useLead = form.dataset.key === 'brevo' && LEAD_ENDPOINT;
        const endpoint = useLead ? LEAD_ENDPOINT! : 'https://api.web3forms.com/submit';
        if (!useLead && !WEB3FORMS_KEY) {
          showStatus('info', m.demo);
          track(form.dataset.track ?? 'form_submitted', { demo: 'true' });
          return;
        }
        if (!useLead) {
          data.append('access_key', WEB3FORMS_KEY!);
          data.append('subject', form.dataset.subject ?? 'Arrels Compartides · web');
        }
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        });
        if (!res.ok) throw new Error(String(res.status));
        track(form.dataset.track ?? 'form_submitted');
        form.reset();
        showStatus('ok', form.dataset.success ?? '');
      } catch {
        showStatus('error', m.error);
      } finally {
        if (submit && label) { submit.disabled = false; submit.innerHTML = label; }
      }
    });
  });
}
