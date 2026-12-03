// Configurators (one per product, opened in place) and the contact form.
import { enquiryEndpoint } from '../data/site.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function send(payload) {
  if (!enquiryEndpoint) return 'not-connected';
  const res = await fetch(enquiryEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Enquiry failed with status ${res.status}`);
  return 'sent';
}

function validate(form) {
  let first = null;
  $$('.field', form).forEach((field) => {
    const input = $('input, select, textarea', field);
    if (!input) return;
    const value = input.value.trim();
    let bad = input.required && !value;
    if (!bad && input.type === 'email' && value) bad = !EMAIL.test(value);
    field.classList.toggle('has-error', bad);
    input.setAttribute('aria-invalid', String(bad));
    if (bad && !first) first = input;
  });
  if (first) first.focus();
  return !first;
}

function selections(config) {
  return $$('[data-group]', config).map((group) => ({
    label: group.dataset.label,
    values: $$('input:checked', group).map((i) => i.value),
  }));
}

function renderSummary(config) {
  const dl = $('[data-summary]', config);
  dl.innerHTML = '';
  selections(config).forEach(({ label, values }) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = values.length ? values.join(', ') : 'Nothing added';
    row.append(dt, dd);
    dl.append(row);
  });
}

function fieldValues(form) {
  const data = {};
  $$('.field input, .field select, .field textarea', form).forEach((i) => (data[i.dataset.key || i.name] = i.value.trim()));
  return data;
}

function finish(done, result, name, what) {
  const first = name.split(' ')[0];
  $('h3', done).textContent = result === 'sent' ? `Thanks, ${first}.` : 'Not sent yet.';
  $('p', done).textContent =
    result === 'sent'
      ? `We have your ${what}. One of our design consultants will review it and reply with a price and next steps.`
      : `Your ${what} is complete, but this form is not connected to an inbox yet, so nothing was sent.`;
  done.hidden = false;
  done.focus();
}

export function initForms({ lenis, ScrollTrigger }) {
  const configs = $$('[data-config]');

  const close = (config) => {
    config.classList.remove('is-open', 'is-settled');
    $$(`[data-configure="${config.dataset.config}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };

  const open = (config, scroll = true) => {
    configs.forEach((c) => c !== config && close(c));
    config.classList.add('is-open');
    $$(`[data-configure="${config.dataset.config}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    renderSummary(config);
    // Refreshing mid-glide would cancel the scroll, so wait for both to finish.
    let settled = false;
    let arrived = !scroll || !lenis;
    const refresh = () => settled && arrived && ScrollTrigger.refresh();
    if (scroll) {
      if (lenis) {
        lenis.scrollTo(config, {
          offset: -70,
          duration: 1.4,
          onComplete: () => {
            arrived = true;
            refresh();
          },
        });
      } else config.scrollIntoView({ block: 'start' });
    }
    setTimeout(() => {
      config.classList.add('is-settled');
      settled = true;
      refresh();
    }, 950);
  };

  configs.forEach((config) => {
    const form = $('[data-config-form]', config);
    const done = $('[data-config-done]', config);
    const summary = $('.config__summary', config);
    renderSummary(config);
    form.addEventListener('change', () => renderSummary(config));
    $('[data-config-close]', config).addEventListener('click', () => {
      close(config);
      $(`[data-configure="${config.dataset.config}"]`)?.focus();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      const button = $('button[type="submit"]', form);
      const details = fieldValues(form);
      button.disabled = true;
      button.textContent = 'Sending';
      try {
        const result = await send({
          type: 'configuration',
          product: config.dataset.name,
          selections: selections(config),
          ...details,
        });
        form.hidden = true;
        summary.hidden = false;
        finish(done, result, details.name, `${config.dataset.name} configuration`);
      } catch (err) {
        console.error(err);
        button.disabled = false;
        button.textContent = 'Send this configuration';
        $('[data-config-error]', config).hidden = false;
      }
    });
  });

  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-configure]');
    if (!button) return;
    const config = $(`[data-config="${button.dataset.configure}"]`);
    if (!config) return;
    config.classList.contains('is-open') ? close(config) : open(config);
  });

  const wanted = location.hash.startsWith('#configure-') ? location.hash.slice('#configure-'.length) : null;
  const linked = wanted && $(`[data-config="${wanted}"]`);
  if (linked) open(linked);

  const enquiry = $('[data-enquiry]');
  if (enquiry) {
    const done = $('[data-enquiry-done]');
    enquiry.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(enquiry)) return;
      const button = $('button[type="submit"]', enquiry);
      const details = fieldValues(enquiry);
      button.disabled = true;
      button.textContent = 'Sending';
      try {
        const result = await send({ type: 'enquiry', ...details });
        enquiry.hidden = true;
        finish(done, result, details.name, 'enquiry');
      } catch (err) {
        console.error(err);
        button.disabled = false;
        button.textContent = 'Send enquiry';
        $('[data-enquiry-error]').hidden = false;
      }
    });
  }
}
