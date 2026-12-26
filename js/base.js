'use strict';
/* Sistema da JS: ajudas gerais (texto, número, movimento, avisos) */
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const reduz = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a, b) => Math.min(b, Math.max(a, v)),
  soma = (l, f) => l.reduce((a, x) => a + f(x), 0);
const saida = (t) => 1 - Math.pow(1 - t, 3),
  suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const NB = '\u00a0',
  cel = () => innerWidth < 720;
const num = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const rs = (v) => {
  const a = Math.round(Math.abs(v) * 100) / 100;
  return (v < 0 ? '\u2212' : '') + 'R$' + NB + num(a, Number.isInteger(a) ? 0 : 2);
};
const rsc = (v) => 'R$' + NB + num(v, 2);
const mil = (v) => (v === 0 ? '0' : num(v / 1000, Number.isInteger(v / 1000) ? 0 : 1) + NB + 'mil');
const pl = (n, um, mais) => num(n) + NB + (n === 1 ? um : mais);
const lista = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]);

/* ícones desenhados à mão, traço único */
const ICO = {
  painel: '<path d="M4.2 17.5a8.8 8.8 0 1 1 15.6 0"/><path d="M12 13.4l3.5-4.6"/><circle cx="12" cy="13.6" r="1.4"/>',
  pipeline:
    '<rect x="3.6" y="4" width="4.7" height="16" rx="1.5"/><rect x="9.7" y="4" width="4.7" height="11" rx="1.5"/><rect x="15.8" y="4" width="4.7" height="6.6" rx="1.5"/>',
  alertas: '<path d="M6.2 10.2a5.8 5.8 0 0 1 11.6 0c0 4.6 1.9 6 1.9 6H4.3s1.9-1.4 1.9-6z"/><path d="M9.9 19.3a2.3 2.3 0 0 0 4.2 0"/>',
  tarefas: '<rect x="4" y="4" width="16" height="16" rx="4.4"/><path d="M8.2 12.4l2.7 2.6 5-5.6"/>',
  clientes: '<path d="M4.4 20V9.2L12 4.4l7.6 4.8V20"/><path d="M3 20h18M9.6 20v-5.2h4.8V20"/>',
  prazos: '<rect x="4" y="5.6" width="16" height="14.6" rx="3.2"/><path d="M4 10.4h16M8.4 3.4v4M15.6 3.4v4M8.2 14.8h3.4"/>',
  notas: '<path d="M6 3.6h12v17l-3-1.9-3 1.9-3-1.9-3 1.9z"/><path d="M9.2 8.4h5.6M9.2 12.2h5.6"/>',
  caixa:
    '<path d="M18.4 8V6.2a2 2 0 0 0-2-2H6.2A2.2 2.2 0 0 0 4 6.4"/><path d="M4 6.4V17a3 3 0 0 0 3 3h10.4a2.4 2.4 0 0 0 2.4-2.4v-7.2A2.4 2.4 0 0 0 17.4 8H6a2 2 0 0 1-2-1.6z"/><path d="M15.8 14h.01"/>',
  mercado:
    '<path d="M4 5.4h12.4v12.2a1.9 1.9 0 0 0 1.9 1.9H6a2 2 0 0 1-2-2z"/><path d="M16.4 9.2H20v8.4a1.8 1.8 0 0 1-3.6 0M7.2 9h6M7.2 12.4h6M7.2 15.8h3.4"/>',
  busca: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8L20 20"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M18.4 5.6l-1.3 1.3M6.9 17.1l-1.3 1.3"/>',
  lua: '<path d="M19.6 14.4A8 8 0 0 1 9.6 4.4a8 8 0 1 0 10 10z"/>',
  seta: '<path d="M5 12h13.4M12.8 6.2l5.8 5.8-5.8 5.8"/>',
  abre: '<path d="M9 6l6 6-6 6"/>',
  baixo: '<path d="M6 9l6 6 6-6"/>',
  ok: '<path d="M5.4 12.6l4.4 4.2 8.8-9.6"/>',
  recolhe: '<path d="M14 6l-6 6 6 6M19 6v12"/>',
  zap: '<path d="M4.6 19.8l1.2-3.7a7.9 7.9 0 1 1 3 2.6z"/><path d="M9 10.6h6.2M9 13.6h3.8"/>',
  receita: '<path d="M4 20h16M5.6 17V10M10 17V10M14 17V10M18.4 17V10M3.6 10L12 4.4 20.4 10z"/>',
  guia: '<path d="M4 6h16v12H4z"/><path d="M7.4 9.4v5.2M10 9.4v5.2M12.4 9.4v5.2M16.6 9.4v5.2"/>',
  doc: '<path d="M6.4 3.8h7l4.2 4.2v12.2H6.4z"/><path d="M13.2 3.8V8h4.4M9.2 12.4h5.6M9.2 15.8h3.6"/>',
  hon: '<circle cx="12" cy="12" r="8"/><path d="M14.6 9.2c-.6-.9-1.6-1.2-2.7-1.2-1.4 0-2.5.7-2.5 1.9 0 2.7 5.4 1.2 5.4 4 0 1.3-1.2 2.1-2.8 2.1-1.3 0-2.4-.5-3-1.5M12 6.6V8M12 16v1.4"/>',
  cert: '<path d="M12 3.6l7 2.6v5.2c0 4.3-2.9 7.4-7 9-4.1-1.6-7-4.7-7-9V6.2z"/><path d="M8.8 12l2.3 2.2 4.2-4.6"/>',
  entra: '<path d="M12 5v12.4M6.4 12l5.6 5.6 5.6-5.6"/>',
  sai: '<path d="M12 19V6.6M6.4 12L12 6.4l5.6 5.6"/>',
  novo: '<path d="M12 4.4l2.1 5 5.3.4-4 3.5 1.2 5.2-4.6-2.8-4.6 2.8 1.2-5.2-4-3.5 5.3-.4z"/>',
  pausa: '<path d="M9 6v12M15 6v12"/>',
  toca: '<path d="M8.4 6l9.4 6-9.4 6z"/>',
  sair: '<path d="M10.4 4.6H6.6a2 2 0 0 0-2 2v10.8a2 2 0 0 0 2 2h3.8"/><path d="M10 12h9.4M15.6 8.2l3.8 3.8-3.8 3.8"/>',
  fora: '<path d="M7.4 16.6l9-9M9.4 7.4h7.2v7.2"/>',
  desfaz: '<path d="M8.4 5L4.4 9l4 4"/><path d="M4.8 9h9a5.2 5.2 0 0 1 0 10.4h-3"/>',
};
const ico = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
/* sinal de situação: cor mais desenho, para quem não distingue cor */
const SIN = { r: '<path d="M8 4.3v4.5M8 11.5v.1"/>', a: '<path d="M4.9 8h6.2"/>', g: '<path d="M4.9 8.3l2.1 2 4.1-4.5"/>' };
const sinal = (c, t = 18) =>
  `<svg class="sin ${c}" width="${t}" height="${t}" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/>${SIN[c]}</svg>`;

/* números que contam */
function conta(el, v, f = num, ms = 950) {
  if (!el) return;
  const de = el._v ?? 0;
  if (el._v === v) return;
  el._v = v;
  cancelAnimationFrame(el._q);
  clearTimeout(el._f);
  if (reduz || document.hidden) {
    el.textContent = f(v);
    return;
  }
  const t0 = performance.now(),
    q = (t) => {
      const p = lim((t - t0) / ms, 0, 1);
      el.textContent = f(Math.round(de + (v - de) * saida(p)));
      if (p < 1) el._q = requestAnimationFrame(q);
    };
  el._q = requestAnimationFrame(q);
  el._f = setTimeout(() => {
    if (el._v === v) el.textContent = f(v);
  }, ms + 120);
}
/* troca o conteúdo de uma área e leva cada item (data-k) do lugar antigo ao novo */
function troca(area, html) {
  const foco = area.contains(document.activeElement) ? document.activeElement.dataset.f : null;
  const antes = new Map($$('[data-k]', area).map((e) => [e.dataset.k, e.getBoundingClientRect()]));
  area.innerHTML = html;
  if (foco) area.querySelector(`[data-f="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
  if (reduz || !antes.size) return;
  for (const e of $$('[data-k]', area)) {
    const a = antes.get(e.dataset.k),
      d = e.getBoundingClientRect();
    if (!a)
      e.animate(
        [
          { opacity: 0, transform: 'scale(.94)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    else {
      const x = a.left - d.left,
        y = a.top - d.top;
      if (Math.abs(x) + Math.abs(y) > 1)
        e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], {
          duration: 460,
          easing: 'cubic-bezier(.2,.8,.2,1)',
        });
    }
  }
}
const some = (e, ms = 260) =>
  new Promise((r) => {
    if (!e || reduz) return r();
    const h = e.offsetHeight;
    const a = e.animate(
      [
        { height: h + 'px', opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateX(26px)', offset: 0.55 },
        { height: '0px', opacity: 0, transform: 'translateX(26px)', paddingBlock: 0, marginBlock: 0 },
      ],
      { duration: ms + 120, easing: 'ease-in-out', fill: 'forwards' },
    );
    e.style.overflow = 'hidden';
    a.onfinish = r;
    setTimeout(r, ms + 260);
  });

/* dica que acompanha o ponteiro */
const Dica = {
  el: null,
  abre(html, x, y) {
    if (!this.el) {
      this.el = document.createElement('div');
      this.el.className = 'dica';
      this.el.setAttribute('role', 'tooltip');
      document.body.append(this.el);
    }
    const e = this.el;
    if (e._h !== html) {
      e.innerHTML = html;
      e._h = html;
    }
    e.classList.add('on');
    const w = e.offsetWidth,
      h = e.offsetHeight;
    let a = x + 16,
      b = y - h - 14;
    if (a + w > innerWidth - 8) a = x - w - 16;
    if (a < 8) a = lim(x - w / 2, 8, innerWidth - w - 8);
    if (b < 8) b = y + 20;
    if (b + h > innerHeight - 8) b = innerHeight - h - 8;
    e.style.transform = `translate(${Math.round(a)}px,${Math.round(b)}px)`;
  },
  fecha() {
    this.el?.classList.remove('on');
  },
};

/* avisos curtos, com desfazer */
const Avisos = {
  aberto: 0,
  /* com uma janela aberta, o aviso mora dentro dela, senão ficaria atrás do véu */
  lugar() {
    const c = $('#avisos'),
      h = $$('dialog[open]').pop() || document.body;
    if (c.parentElement !== h) h.append(c);
    return c;
  },
  mostra(txt, { rotulo, acao, som = 'ok', ms = 5200 } = {}) {
    const c = this.lugar(),
      e = document.createElement('div');
    e.className = 'aviso';
    e.innerHTML = `<i>${ico(som)}</i><p></p>`;
    $('p', e).textContent = txt;
    while (c.children.length > 1) c.firstElementChild.remove();
    let vivo = true;
    const fim = () => {
      if (!vivo) return;
      vivo = false;
      if (acao) this.aberto = Math.max(0, this.aberto - 1);
      clearTimeout(r);
      if (reduz) return e.remove();
      e.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 200 }).onfinish = () => e.remove();
      setTimeout(() => e.remove(), 320);
    };
    if (acao) {
      this.aberto++;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = rotulo || 'Desfazer';
      b.onclick = () => {
        acao();
        fim();
      };
      e.append(b);
    }
    c.append(e);
    if (!reduz)
      e.animate(
        [
          { opacity: 0, transform: 'translateY(16px) scale(.97)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 320, easing: 'cubic-bezier(.2,.9,.2,1)' },
      );
    const r = setTimeout(fim, ms);
    return fim;
  },
};
