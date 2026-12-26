'use strict';
/* Entradas e saídas: duas linhas, e o espaço entre elas é o que sobrou. Mês aberto e previsão vão tracejados */
const NS = 'http://www.w3.org/2000/svg';
const sv = (n, a = {}, p) => {
  const e = document.createElementNS(NS, n);
  for (const k in a) e.setAttribute(k, a[k]);
  p?.append(e);
  return e;
};
let serieSeq = 0;
class EntraSai {
  constructor(host, { pontos = 12 } = {}) {
    this.host = host;
    this.n = pontos;
    this.id = 'es' + ++serieSeq;
    const s = (this.s = sv('svg', { class: 'es', tabindex: 0, role: 'img' }, host));
    const d = sv('defs', {}, s);
    const g = sv('linearGradient', { id: this.id + 'g', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    sv('stop', { offset: 0, class: 'g0' }, g);
    sv('stop', { offset: 1, class: 'g1' }, g);
    const cp = sv('clipPath', { id: this.id + 'c' }, d);
    this.cp = sv('rect', { x: 0, y: -20, width: 0, height: 900 }, cp);
    this.jan = sv('rect', { class: 'jan', rx: 10 }, s);
    this.gr = sv('g', { class: 'gr' }, s);
    this.ex = sv('g', { class: 'ex' }, s);
    const v = sv('g', { 'clip-path': `url(#${this.id}c)` }, s);
    this.ar = sv('path', { class: 'ar', fill: `url(#${this.id}g)` }, v);
    this.ls = sv('path', { class: 'ls' }, v);
    this.lsp = sv('path', { class: 'ls pv' }, v);
    this.le = sv('path', { class: 'le' }, v);
    this.lep = sv('path', { class: 'le pv' }, v);
    this.cz = sv('line', { class: 'cz' }, s);
    this.ps = sv('circle', { class: 'ps', r: 5 }, s);
    this.pe = sv('circle', { class: 'pe', r: 5 }, s);
    this.i = null;
    s.addEventListener('pointermove', (e) => {
      const r = s.getBoundingClientRect();
      this.foca(this.perto(e.clientX - r.left), e.clientX, r.top + this.T);
    });
    s.addEventListener('pointerleave', () => this.foca(null));
    s.addEventListener('blur', () => this.foca(null));
    s.addEventListener('keydown', (e) => {
      const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!p) return;
      e.preventDefault();
      const i = lim((this.i ?? (p > 0 ? -1 : this.n)) + p, 0, this.n - 1),
        r = s.getBoundingClientRect();
      this.foca(i, r.left + this.x(i), r.top + this.T);
    });
    this.ro = new ResizeObserver(() => {
      if (this.v) this.pinta(this.v);
    });
    this.ro.observe(host);
    this.abriu = false;
  }
  fim() {
    this.ro.disconnect();
    cancelAnimationFrame(this.q);
    this.morto = true;
  }
  dados(serie, ms) {
    this.d = serie.slice(0, this.n);
    this.ms = ms;
    const alvo = {
      e: this.d.map((x) => x.ent),
      s: this.d.map((x) => x.sai ?? 0),
      t: 0,
      so: this.d[0].sai === null ? 0 : 1,
      j0: ms ? ms[0] : -1,
      j1: ms ? ms[ms.length - 1] : -1,
    };
    alvo.t = this.teto(Math.max(...alvo.e, ...alvo.s));
    this.s.setAttribute(
      'aria-label',
      'Entradas e saídas por mês. ' +
        this.d.map((x) => `${MESX[x.m]}: entraram ${rs(x.ent)}${x.sai !== null ? `, saíram ${rs(x.sai)}` : ''}`).join('. '),
    );
    const de = this.v;
    cancelAnimationFrame(this.q);
    clearTimeout(this.fm);
    if (!de || reduz || document.hidden) {
      this.v = alvo;
      this.pinta(alvo);
      if (!this.abriu) {
        this.abriu = true;
        this.cp.setAttribute('width', 4000);
        if (!reduz && !document.hidden) {
          const w = this.host.clientWidth || 900;
          this.cp.animate([{ width: '0px' }, { width: w + 'px' }], { duration: 1500, easing: 'cubic-bezier(.45,.05,.25,1)' });
        }
      }
      return;
    }
    const t0 = performance.now(),
      m = (a, b, p) => a + (b - a) * p,
      q = (t) => {
        const p = suave(lim((t - t0) / 800, 0, 1));
        this.v = {
          e: alvo.e.map((x, i) => m(de.e[i], x, p)),
          s: alvo.s.map((x, i) => m(de.s[i], x, p)),
          t: m(de.t, alvo.t, p),
          so: m(de.so, alvo.so, p),
          j0: m(de.j0, alvo.j0, p),
          j1: m(de.j1, alvo.j1, p),
        };
        this.pinta(this.v);
        if (p < 1) this.q = requestAnimationFrame(q);
      };
    this.q = requestAnimationFrame(q);
    this.fm = setTimeout(() => {
      if (!this.morto) {
        this.v = alvo;
        this.pinta(alvo);
      }
    }, 950);
  }
  teto(v) {
    const p = v > 12000 ? 5000 : v > 5000 ? 2000 : v > 2400 ? 1000 : 500;
    return Math.ceil((v * 1.04) / p) * p;
  }
  x(i) {
    return this.L + (this.W - this.L - this.R) * (this.n === 1 ? 0.5 : i / (this.n - 1));
  }
  perto(px) {
    return lim(Math.round((px - this.L) / ((this.W - this.L - this.R) / (this.n - 1))), 0, this.n - 1);
  }
  /* curva que nunca passa do valor real entre dois meses */
  curva(p) {
    const n = p.length;
    if (n < 2) return '';
    const d = [],
      m = [];
    for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    return p
      .slice(1)
      .map((q, i) => {
        const h = (q[0] - p[i][0]) / 3;
        return `C${(p[i][0] + h).toFixed(1)} ${(p[i][1] + m[i] * h).toFixed(1)} ${(q[0] - h).toFixed(1)} ${(q[1] - m[i + 1] * h).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      })
      .join('');
  }
  trecho(p, a, b) {
    /* curva inteira, cortada entre dois índices */ const c = this.curva(p).split('C').slice(1);
    return (
      `M${p[a][0].toFixed(1)} ${p[a][1].toFixed(1)}` +
      c
        .slice(a, b)
        .map((x) => 'C' + x)
        .join('')
    );
  }
  pinta(v) {
    const W = (this.W = this.host.clientWidth),
      H = (this.H = this.host.clientHeight);
    if (!W || !H) return;
    const est = W < 520;
    this.L = est ? 50 : 52;
    this.R = est ? 16 : 24;
    this.T = 16;
    const base = H - 30,
      y = (q) => base - ((base - this.T) * q) / v.t;
    this.y = y;
    this.s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.s.setAttribute('width', W);
    this.s.setAttribute('height', H);
    const passo = v.t > 12000 ? 5000 : v.t > 5000 ? 2000 : v.t > 2400 ? 1000 : 500;
    let g = '';
    for (let q = 0; q <= v.t + 1; q += passo)
      g += `<line x1="${this.L}" x2="${W - this.R + 8}" y1="${y(q).toFixed(1)}" y2="${y(q).toFixed(1)}"/><text x="${this.L - (est ? 7 : 12)}" y="${(y(q) + 4.5).toFixed(1)}" text-anchor="end">${q === 0 ? '0' : num(q / 1000, q % 1000 ? 1 : 0) + (est && q + passo <= v.t + 1 ? '' : ' mil')}</text>`;
    this.gr.innerHTML = g;
    const cada = est && this.n > 12 ? 3 : est ? 2 : 1;
    this.ex.innerHTML = this.d
      .map((x, i) =>
        ((this.n - 1 - i) % cada && cada > 1 && !(i === JAN && this.n > 12)) ||
        (cada > 1 && this.n > 12 && i !== JAN && Math.abs(i - JAN) < 2)
          ? ''
          : `<text x="${this.x(i).toFixed(1)}" y="${H - 7}" text-anchor="middle" class="${x.m === JAN ? 'at' : ''}">${x.n}</text>`,
      )
      .join('');
    const pe = v.e.map((q, i) => [this.x(i), y(q)]),
      ps = v.s.map((q, i) => [this.x(i), y(q * v.so)]);
    const u = Math.min(JAN - 1, this.n - 1),
      f = this.n - 1;
    this.le.setAttribute('d', this.trecho(pe, 0, u));
    this.lep.setAttribute('d', f > u ? this.trecho(pe, u, f) : '');
    this.ls.setAttribute('d', this.trecho(ps, 0, u));
    this.lsp.setAttribute('d', f > u ? this.trecho(ps, u, f) : '');
    for (const l of [this.ls, this.lsp]) l.style.opacity = v.so;
    const volta = ps.slice().reverse();
    this.ar.setAttribute('d', this.trecho(pe, 0, f) + `L${volta[0][0]} ${volta[0][1]}` + this.curva(volta) + 'Z');
    if (v.j0 >= 0) {
      const w = (W - this.L - this.R) / (this.n - 1),
        a = this.x(0) + w * (v.j0 - 0.42),
        b = this.x(0) + w * (v.j1 + 0.42);
      this.jan.setAttribute('x', Math.max(this.L - 8, a));
      this.jan.setAttribute('width', Math.max(0, Math.min(W - 2, b) - Math.max(this.L - 8, a)));
      this.jan.setAttribute('y', 2);
      this.jan.setAttribute('height', H - 4);
    } else this.jan.setAttribute('width', 0);
    if (this.i != null) this.marca();
  }
  marca() {
    const i = this.i,
      X = this.x(i);
    this.cz.setAttribute('x1', X);
    this.cz.setAttribute('x2', X);
    this.cz.setAttribute('y1', this.T - 6);
    this.cz.setAttribute('y2', this.H - 30);
    this.pe.setAttribute('cx', X);
    this.pe.setAttribute('cy', this.y(this.v.e[i]));
    this.ps.setAttribute('cx', X);
    this.ps.setAttribute('cy', this.y(this.v.s[i]));
  }
  foca(i, cx, cy) {
    this.i = i;
    this.s.classList.toggle('foco', i != null);
    this.s.classList.toggle('so', i != null && this.d[i].sai === null);
    if (i == null) return Dica.fecha();
    this.marca();
    const d = this.d[i],
      ano = d.m < JAN ? 2026 : 2027;
    Dica.abre(
      `<b>${MESX[d.m]} de ${ano}${d.m === JAN ? ', previsto' : d.m > JAN ? ', previsão' : ''}</b><p><i class="k e"></i><strong>${rs(d.ent)}</strong> entradas</p>${d.sai !== null ? `<p><i class="k s"></i><strong>${rs(d.sai)}</strong> saídas</p><p><i class="k"></i><strong>${rs(d.ent - d.sai)}</strong> de sobra</p>` : ''}${d.m === JAN && this.agora != null ? `<p><i class="k"></i><strong>${rs(this.agora)}</strong> já entraram</p>` : ''}`,
      cx,
      cy + 34,
    );
  }
}
/* anel de progresso */
const anel = (id, t = 132) =>
  `<svg class="anel" id="${id}" viewBox="0 0 120 120" width="${t}" height="${t}" aria-hidden="true"><circle cx="60" cy="60" r="51"/><circle class="v" cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="0 100"/></svg>`;
const anda = (id, p) =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() => $('#' + id + ' .v')?.setAttribute('stroke-dasharray', `${lim(p, 0, 1) * 100} 100`)),
  );
