'use strict';
/* Do contato ao caixa: um rio desenhado em canvas. Do lado esquerdo a medida é empresa, do lado direito é dinheiro */
const TEMA = {
  cor: {},
  le() {
    const s = getComputedStyle(document.documentElement),
      v = (n) => s.getPropertyValue(n).trim();
    this.cor = {
      ouro: v('--ouro-rgb'),
      ouroF: v('--ouro-f-rgb'),
      cacau: v('--cacau-rgb'),
      conta: v('--conta-rgb'),
      tinta: v('--tinta'),
      tinta2: v('--tinta2'),
      bg: v('--bg'),
      r: v('--r'),
      escuro: document.documentElement.dataset.tema === 'escuro',
    };
  },
};
const cor = (rgb, a) => `rgb(${rgb} / ${a})`;
const bez = (a, b, c, d, t) => {
  const m = 1 - t;
  return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
};

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
class Fluxo {
  constructor(cv, { dica, clica } = {}) {
    this.cv = cv;
    this.c = cv.getContext('2d');
    this.dica = dica;
    this.clica = clica;
    this.contas = {};
    this.cometas = [];
    this.aneis = [];
    this.quente = null;
    this.brilho = {};
    this.vis = true;
    this.k = null;
    this.abre = 0;
    this.relogio = 0;
    this.ro = new ResizeObserver(() => this.mede());
    this.ro.observe(cv.parentElement);
    this.io = new IntersectionObserver((l) => {
      this.vis = l[l.length - 1].isIntersecting;
      this.anda();
    });
    this.io.observe(cv);
    this.aoVer = () => this.anda();
    document.addEventListener('visibilitychange', this.aoVer);
    cv.addEventListener('pointermove', (e) => this.aponta(e));
    cv.addEventListener('pointerleave', () => this.solta());
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') this.aponta(e);
    });
    cv.addEventListener('click', (e) => {
      const a = this.acha(e);
      if (a?.conta?.o) this.clica?.('opp', a.conta.o.id);
      else if (e.pointerType === 'mouse' && a)
        this.clica?.(['receb', 'avenc', 'atras', 'casa', 'avul'].includes(a.k) ? 'caixa' : 'pipeline');
    });
    this.mede();
  }
  fim() {
    this.ro.disconnect();
    this.io.disconnect();
    document.removeEventListener('visibilitychange', this.aoVer);
    cancelAnimationFrame(this.q);
    this.q = 0;
    this.morto = true;
  }
  mede() {
    const p = this.cv.parentElement;
    if (!p.clientWidth) return;
    const W = p.clientWidth,
      H = this.cv.clientHeight || p.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (W === this.W && H === this.H && d === this.d) return;
    this.W = W;
    this.H = H;
    this.d = d;
    this.V = W < 640;
    this.cv.width = Math.round(W * d);
    this.cv.height = Math.round(H * d);
    if (this.k) {
      this.alvo = this.leiaute(this.k);
      this.at = JSON.parse(JSON.stringify(this.alvo));
      this.de = null;
    }
    this.anda(true);
  }
  /* onde cada faixa começa e termina: [u0,a0,b0,u1,a1,b1], u ao longo do rio e a..b atravessado */
  leiaute(k) {
    const V = this.V,
      W = this.W,
      H = this.H,
      larg = V ? Math.min(176, W * 0.44) : 0;
    const u = V
        ? { A: 46, B: H * 0.262, E: H * 0.425, C: H * 0.6, D: H * 0.86 }
        : { A: W * 0.135, B: W * 0.3, E: W * 0.452, C: W * 0.565, D: W * 0.785 },
      v0 = V ? 20 : 8,
      v1 = V ? 20 + larg : H - 10,
      S = v1 - v0,
      pL = V ? 0.46 : 0.42,
      pR = V ? 0.46 : 0.42;
    const T = Math.max(1, k.opp),
      R = Math.max(1, k.previsto),
      kL = (S * pL) / T,
      kR = (S * pR) / R,
      f = {},
      n = {};
    const vazio = (S * (V ? 0.98 : 0.84) - S * pL) / 3;
    let y = v0,
      b0 = v0 + (S * (V ? 0.98 : 0.84) - S * pL) / 2,
      yb = b0;
    for (const c of k.canal) {
      const h = c.t * kL;
      n['c_' + c.k] = [u.A, y, y + h];
      f['c_' + c.k] = [u.A, y, y + h, u.B, yb, yb + h];
      y += h + vazio;
      yb += h;
    }
    n.opp = [u.B, b0, b0 + S * pL * (k.opp ? 1 : 0)];
    const hA = k.ab.length * kL,
      hF = k.fech.length * kL,
      hP = k.perd.length * kL,
      rF = k.novos * kR,
      rC = k.casa * kR,
      rV = k.avul * kR,
      gv = k.avul ? (V ? 4 : 9) : 0;
    const cAvul = v1 - rV,
      cCasa = cAvul - gv - rC,
      topoF = v0 + hA,
      meio = topoF + (cCasa - topoF) / 2;
    f.conv = [u.B, b0, b0 + hA, u.E, v0, v0 + hA];
    n.conv = [u.E, v0, v0 + hA];
    f.fech = [u.B, b0 + hA, b0 + hA + hF, u.C, meio - hF / 2, meio + hF / 2];
    n.fech = [u.C, meio - Math.max(hF, rF) / 2, meio + Math.max(hF, rF) / 2];
    const du = u.B + (u.C - u.B) * (V ? 0.5 : 0.58),
      pv = V ? v1 + 4 : v1 + 10;
    f.perd = [u.B, b0 + hA + hF, b0 + hA + hF + hP, du, pv - hP * 0.55, pv];
    n.casa = [u.C, cCasa, cCasa + rC];
    n.avul = [u.C, cAvul, cAvul + rV];
    const d0 = V ? v0 + S * 0.3 : v0 + S * 0.44;
    let yd = d0;
    for (const [q, h, a, b] of [
      ['novos', rF, meio - rF / 2, meio + rF / 2],
      ['casa', rC, cCasa, cCasa + rC],
      ['avul', rV, cAvul, cAvul + rV],
    ]) {
      f[q] = [u.C, a, b, u.D, yd, yd + h];
      yd += h;
    }
    yd = d0;
    for (const [q, v] of [
      ['receb', k.caixa],
      ['avenc', k.avencer],
      ['atras', k.atrasado],
    ]) {
      n[q] = [u.D, yd, yd + v * kR];
      yd += v * kR;
    }
    return { f, n };
  }
  dados(k) {
    const antes = this.at;
    this.k = k;
    if (!this.W) return;
    this.alvo = this.leiaute(k);
    if (!antes) {
      this.at = JSON.parse(JSON.stringify(this.alvo));
      this.abre = reduz ? 0 : performance.now();
      this.de = null;
    } else {
      this.de = JSON.parse(JSON.stringify(antes));
      this.t0 = performance.now();
    }
    /* um ponto por empresa em cada faixa */
    const q = {
      conv: 0,
      fech: k.fech.length,
      perd: k.perd.length,
      novos: k.fech.length,
      casa: noRamo(E.clientes).filter((c) => c.e < k.ms[0]).length,
      avul: 0,
    };
    for (const c of k.canal) q['c_' + c.k] = c.t;
    for (const [n, qt] of Object.entries(q)) {
      const l = (this.contas[n] ??= []);
      while (l.length > qt) l.pop();
      while (l.length < qt)
        l.push({
          t: (l.length + Math.random() * 0.7) / Math.max(1, qt),
          p: 0.1 + 0.8 * ((l.length * 0.618 + 0.31) % 1),
          v: 0.82 + Math.random() * 0.36,
        });
    }
    const sala = (this.sala ??= []);
    this.sala = k.ab.map((o, i) => {
      const j = sala.find((s) => s.o.id === o.id);
      return j
        ? Object.assign(j, { o })
        : {
            o,
            x: 0.18 + 0.64 * ((i * 0.618 + 0.2) % 1),
            y: (i + 0.5) / k.ab.length,
            f: Math.random() * 6.28,
            g: Math.random() * 6.28,
            e: antes ? 0 : 1,
          };
    });
    this.anda();
  }
  tema() {
    this.anda(true);
  }
  /* um clarão que corre pelas faixas, quando algo acontece */
  cometa(faixas, fim) {
    if (reduz) return;
    let t = performance.now();
    for (const f of faixas) {
      this.cometas.push({ f, t0: t, d: 760 });
      t += 700;
    }
    if (fim) this.aneis.push({ n: fim, t0: t });
    this.anda();
  }
  anda(uma) {
    if (this.morto) return;
    if (!this.q && (uma || (this.vis && !document.hidden)))
      this.q = requestAnimationFrame((t) => {
        this.q = 0;
        this.quadro(t);
      });
  }
  quadro(t) {
    if (!this.k || !this.W || !this.at) return;
    const dt = Math.min(0.05, (t - (this.ult || t)) / 1000);
    this.ult = t;
    this.relogio += dt;
    if (this.de) {
      const p = lim((t - this.t0) / 850, 0, 1),
        s = suave(p);
      for (const g of ['f', 'n'])
        for (const q in this.alvo[g]) {
          const a = this.de[g][q] || this.alvo[g][q],
            b = this.alvo[g][q];
          this.at[g][q] = b.map((x, i) => a[i] + (x - a[i]) * s);
        }
      if (p >= 1) this.de = null;
    }
    this.pinta(t, dt);
    if (this.vis && !document.hidden && (!reduz || this.de)) this.anda();
  }
  ponto(f, s, p) {
    const m = (f[0] + f[3]) / 2,
      u = bez(f[0], m, m, f[3], s),
      a = f[1] + (f[2] - f[1]) * p,
      b = f[4] + (f[5] - f[4]) * p,
      v = bez(a, a, b, b, s);
    return this.V ? [v, u] : [u, v];
  }
  faixa(f) {
    const c = this.c,
      [u0, a0, b0, u1, a1, b1] = f,
      m = (u0 + u1) / 2;
    c.beginPath();
    if (this.V) {
      c.moveTo(a0, u0);
      c.bezierCurveTo(a0, m, a1, m, a1, u1);
      c.lineTo(b1, u1);
      c.bezierCurveTo(b1, m, b0, m, b0, u0);
    } else {
      c.moveTo(u0, a0);
      c.bezierCurveTo(m, a0, m, a1, u1, a1);
      c.lineTo(u1, b1);
      c.bezierCurveTo(m, b1, m, b0, u0, b0);
    }
    c.closePath();
  }
  grad(f, lista) {
    const g = this.V ? this.c.createLinearGradient(0, f[0], 0, f[3]) : this.c.createLinearGradient(f[0], 0, f[3], 0);
    lista.forEach((x, i) => g.addColorStop(i / (lista.length - 1), x));
    return g;
  }
  caixa(u0, u1, a, b, r) {
    const c = this.c;
    c.beginPath();
    this.V ? c.roundRect(a, u0, Math.max(0, b - a), u1 - u0, r) : c.roundRect(u0, a, u1 - u0, Math.max(0, b - a), r);
  }
  pinta(t, dt) {
    const c = this.c,
      V = this.V,
      K = this.k,
      T = TEMA.cor,
      N = this.at.n,
      F = this.at.f,
      esc = T.escuro,
      L = this.H;
    c.setTransform(this.d, 0, 0, this.d, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    /* abertura: o rio avança da esquerda para a direita */
    let frente = 1e9;
    if (this.abre) {
      const p = (t - this.abre) / 1500;
      if (p >= 1) this.abre = 0;
      else frente = (V ? this.H : this.W) * suave(lim(p, 0, 1)) * 1.04;
    }
    c.save();
    if (frente < 1e9) {
      c.beginPath();
      V ? c.rect(0, 0, this.W, frente) : c.rect(0, 0, frente, this.H);
      c.clip();
    }
    const O = T.ouro,
      C = T.cacau,
      q = this.quente,
      apaga = (k) =>
        !q ||
        q === k ||
        (q === 'opp' && k.startsWith('c_')) ||
        (q === 'conv' && k === 'conv') ||
        (q === 'fech' && (k === 'novos' || k === 'fech')) ||
        (q === 'novos' && k === 'fech')
          ? 1
          : 0.32;
    const est = {};
    for (const x of K.canal) est['c_' + x.k] = [[cor(O, esc ? 0.1 : 0.16), cor(O, esc ? 0.34 : 0.46)], T.ouro];
    est.conv = [[cor(O, esc ? 0.34 : 0.46), cor(O, esc ? 0.16 : 0.22)], T.ouro];
    est.fech = [[cor(O, esc ? 0.42 : 0.55), cor(O, esc ? 0.62 : 0.8)], T.ouro];
    est.perd = [[cor(C, esc ? 0.2 : 0.2), cor(C, 0)], T.cacau];
    est.novos = [[cor(O, esc ? 0.62 : 0.8), cor(O, esc ? 0.5 : 0.62)], T.ouro];
    est.casa = [[cor(C, esc ? 0.13 : 0.13), cor(O, esc ? 0.36 : 0.46)], T.ouro];
    est.avul = [[cor(C, esc ? 0.22 : 0.24), cor(O, esc ? 0.36 : 0.46)], T.ouro];
    for (const k in est) {
      const f = F[k],
        g1 = f[2] - f[1],
        g2 = f[5] - f[4];
      if (Math.max(g1, g2) < 0.3) continue;
      const [cs, lin] = est[k];
      c.globalAlpha = apaga(k);
      this.faixa(f);
      c.fillStyle = this.grad(f, cs);
      c.fill();
      /* fios de luz correndo dentro da faixa */
      if (k !== 'perd') {
        const nf = Math.min(6, Math.max(1, Math.round(Math.max(g1, g2) / 13)));
        c.lineWidth = 1;
        c.strokeStyle = cor(lin, esc ? 0.5 : 0.55);
        c.setLineDash([3, 17]);
        for (let i = 0; i < nf; i++) {
          const p = (i + 0.5) / nf;
          c.lineDashOffset = -(this.relogio * 34 + i * 7.3);
          c.beginPath();
          const m = (f[0] + f[3]) / 2,
            a = f[1] + g1 * p,
            b = f[4] + g2 * p;
          V ? (c.moveTo(a, f[0]), c.bezierCurveTo(a, m, b, m, b, f[3])) : (c.moveTo(f[0], a), c.bezierCurveTo(m, a, m, b, f[3], b));
          c.stroke();
        }
        c.setLineDash([]);
      }
    }
    c.globalAlpha = 1;
    /* sala das que ainda estão em conversa */
    const sl = V ? 52 : 74,
      nc = N.conv,
      sa = nc[1] - 7,
      sb = nc[2] + 7;
    if (K.ab.length) {
      c.globalAlpha = apaga('conv');
      this.caixa(nc[0], nc[0] + sl, sa, sb, Math.min(14, (sb - sa) / 2));
      c.fillStyle = cor(O, esc ? 0.1 : 0.14);
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = cor(O, esc ? 0.42 : 0.6);
      c.stroke();
      c.globalAlpha = 1;
    }
    /* portões */
    const portao = (k, l, cr, al = 1) => {
      const n = N[k];
      if (n[2] - n[1] < 0.4) return;
      c.globalAlpha = al;
      this.caixa(n[0] - l / 2, n[0] + l / 2, n[1], n[2], Math.min(l / 2, (n[2] - n[1]) / 2));
      c.fillStyle = cr;
      c.fill();
      c.globalAlpha = 1;
    };
    for (const x of K.canal) portao('c_' + x.k, 4, cor(O, 1), apaga('c_' + x.k));
    portao('opp', 5, T.tinta);
    portao('fech', 5, cor(T.ouroF, 1));
    portao('casa', 4, cor(C, 0.6), apaga('casa'));
    portao('avul', 4, cor(C, 0.6), apaga('avul'));
    /* caixa: recebido cheio, a vencer vazado, atrasado vermelho */
    const lc = V ? 30 : 34,
      bl = (k, fn) => {
        const n = N[k];
        if (n[2] - n[1] < 0.5) return;
        const g = 1.5;
        c.globalAlpha = apaga(k === 'receb' ? 'novos' : k) < 1 && q !== k && !['novos', 'casa', 'avul'].includes(q) ? 0.45 : 1;
        this.caixa(n[0], n[0] + lc, n[1] + (k === 'receb' ? 0 : g), n[2] - (k === 'atras' ? 0 : g), Math.min(6, (n[2] - n[1]) / 3));
        fn();
        c.globalAlpha = 1;
      };
    bl('receb', () => {
      const n = N.receb;
      c.fillStyle = this.grad([n[0], 0, 0, n[0] + lc], [cor(O, 1), cor(T.ouroF, 1)]);
      c.fill();
    });
    bl('avenc', () => {
      c.fillStyle = cor(O, 0.16);
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = cor(O, 0.95);
      c.stroke();
    });
    bl('atras', () => {
      c.fillStyle = T.r;
      c.fill();
    });
    /* pontos: cada um é uma empresa */
    const raio = V ? 2.5 : 2.9;
    c.fillStyle = cor(T.conta, 1);
    for (const [k, l] of Object.entries(this.contas)) {
      const f = F[k];
      if (!f || !l.length) continue;
      const g = Math.max(f[2] - f[1], f[5] - f[4]);
      if (g < 0.3) continue;
      const len = Math.hypot(f[3] - f[0], f[4] - f[1]);
      const al = apaga(k);
      for (const b of l) {
        if (!reduz) {
          b.t += (dt * b.v * (V ? 40 : 52)) / len;
          if (b.t > 1) b.t -= 1;
        }
        const [x, y] = this.ponto(f, b.t, b.p);
        let a = Math.min(1, b.t * 9, (1 - b.t) * 9);
        if (k === 'perd') a = Math.min(b.t * 9, 1) * (1 - b.t) * 0.8;
        c.globalAlpha = lim(a, 0, 1) * al;
        if (k === 'perd') c.fillStyle = cor(C, 1);
        const r = Math.min(raio, Math.max(1.4, g * 0.42));
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        if (k === 'perd') c.fillStyle = cor(T.conta, 1);
      }
    }
    c.globalAlpha = 1;
    if (this.sala)
      for (const s of this.sala) {
        if (s.e < 1) s.e = Math.min(1, s.e + dt * 2.2);
        const w = reduz ? 0 : 1,
          uu = nc[0] + sl * (s.x + 0.05 * Math.sin(this.relogio * 0.9 + s.f) * w),
          vv = sa + 8 + (sb - sa - 16) * s.y + 3 * Math.cos(this.relogio * 0.8 + s.g) * w;
        s.px = V ? vv : uu;
        s.py = V ? uu : vv;
        const r = (V ? 3.2 : 4) * (this.qc === s ? 1.5 : 1) * saida(s.e);
        c.globalAlpha = apaga('conv');
        c.beginPath();
        c.arc(s.px, s.py, r + 3, 0, 7);
        c.fillStyle = cor(O, esc ? 0.25 : 0.3);
        c.fill();
        c.beginPath();
        c.arc(s.px, s.py, r, 0, 7);
        c.fillStyle = cor(T.conta, 1);
        c.fill();
      }
    c.globalAlpha = 1;
    /* clarões */
    this.cometas = this.cometas.filter((o) => t < o.t0 + o.d);
    for (const o of this.cometas) {
      const p = (t - o.t0) / o.d;
      if (p < 0) continue;
      const f = F[o.f];
      if (!f) continue;
      for (let i = 0; i < 16; i++) {
        const s = suave(p) - i * 0.022;
        if (s < 0) break;
        const [x, y] = this.ponto(f, s, 0.5);
        c.globalAlpha = (1 - i / 16) * 0.75 * Math.min(1, (1 - p) * 5);
        c.beginPath();
        c.arc(x, y, (V ? 6.5 : 8) * (1 - i / 18), 0, 7);
        c.fillStyle = cor(i < 2 ? T.conta : O, 1);
        c.fill();
      }
    }
    this.aneis = this.aneis.filter((o) => t < o.t0 + 900);
    for (const o of this.aneis) {
      const p = (t - o.t0) / 900;
      if (p < 0) continue;
      const n = N[o.n];
      const uu = n[0] + lc / 2,
        vv = (n[1] + n[2]) / 2,
        [x, y] = V ? [vv, uu] : [uu, vv];
      c.globalAlpha = (1 - p) * 0.8;
      c.lineWidth = 2;
      c.strokeStyle = cor(O, 1);
      c.beginPath();
      c.arc(x, y, 14 + saida(p) * 46, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
    this.textos(N, F, K, T, sl, lc);
    c.restore();
  }
  textos(N, F, K, T, sl, lc) {
    const c = this.c,
      V = this.V,
      q = this.quente;
    c.textBaseline = 'middle';
    const f1 = '500 13px Inter,sans-serif',
      f2 = '680 13px Inter,sans-serif';
    const halo = (s, x, y) => {
      c.globalAlpha = 0.82;
      c.lineWidth = 5;
      c.lineJoin = 'round';
      c.strokeStyle = T.bg;
      c.strokeText(s, x, y);
      c.globalAlpha = 1;
      c.fillText(s, x, y);
    };
    const par = (a, b, x, y) => {
      c.textAlign = 'left';
      c.font = f2;
      const w = c.measureText(a).width;
      c.fillStyle = T.tinta;
      halo(a, x, y);
      c.font = f1;
      c.fillStyle = T.tinta2;
      halo(b, x + w + 5, y);
    };
    if (V) {
      c.textAlign = 'center';
      for (const x of K.canal) {
        const n = N['c_' + x.k];
        c.font = f2;
        c.fillStyle = T.tinta;
        c.fillText(num(x.t), (n[1] + n[2]) / 2, n[0] - 14);
      }
      if (K.ab.length) {
        const n = N.conv;
        c.textAlign = 'left';
        c.font = f2;
        c.fillStyle = T.tinta;
        const a = num(K.ab.length),
          w = c.measureText(a).width;
        halo(a, n[1] - 5, n[0] + sl + 15);
        c.font = f1;
        c.fillStyle = T.tinta2;
        halo(K.ab.length === 1 ? 'aberta' : 'abertas', n[1] + w, n[0] + sl + 15);
        c.textAlign = 'center';
      }
      const n = N.casa;
      if (n[2] - n[1] > 54) {
        c.font = '600 12.5px Inter,sans-serif';
        c.fillStyle = T.tinta2;
        halo('Carteira', (n[1] + n[2]) / 2, n[0] + 19);
      }
      return;
    }
    for (const x of K.canal) {
      const n = N['c_' + x.k],
        y = (n[1] + n[2]) / 2;
      c.font = f2;
      const w = c.measureText(num(x.t)).width;
      c.textAlign = 'right';
      c.fillStyle = T.tinta;
      c.fillText(num(x.t), n[0] - 13, y);
      c.font = f1;
      c.fillStyle = T.tinta2;
      c.fillText(x.n, n[0] - 13 - w - 8, y);
    }
    const curto = this.W < 900,
      nc = N.conv;
    if (K.ab.length) par(num(K.ab.length), curto ? (K.ab.length === 1 ? 'aberta' : 'abertas') : 'em conversa', nc[0], nc[2] + 22);
    const nf = N.fech;
    if (K.fech.length) par(num(K.fech.length), K.fech.length === 1 ? 'fechado' : 'fechados', nf[0] + 13, nf[1] - 12);
    const fp = F.perd;
    if (K.perd.length) {
      const x = K.perd.length === 1 ? 'não avançou' : 'não avançaram';
      c.font = f2;
      const w = c.measureText(num(K.perd.length) + x).width + 8;
      par(num(K.perd.length), x, Math.min(fp[3] - 2, N.casa[0] - w - 10), this.H - 13);
    }
    const n1 = N.casa,
      nq = noRamo(E.clientes).filter((x) => x.e < K.ms[0]).length;
    if (nq) par(num(nq), curto ? 'na carteira' : nq === 1 ? 'cliente na carteira' : 'clientes na carteira', n1[0] + 13, n1[1] - 12);
    const n2 = N.avul;
    if (n2[2] - n2[1] > 12) par('Avulsos', rs(K.avul), n2[0] + 13, (n2[1] + n2[2]) / 2);
    /* legendas do caixa, sem encostar uma na outra */
    const l = [
      ['receb', 'Recebido', K.caixa],
      ['avenc', 'A vencer', K.avencer],
      ['atras', 'Atrasado', K.atrasado],
    ]
      .filter((x) => x[2] > 0)
      .map((x) => ({ n: x[1], v: x[2], y: (N[x[0]][1] + N[x[0]][2]) / 2 }));
    for (let i = l.length - 2; i >= 0; i--) l[i].y = Math.min(l[i].y, l[i + 1].y - 38);
    const x = N.receb[0] + lc + 13;
    c.textAlign = 'left';
    for (const i of l) {
      c.font = f1;
      c.fillStyle = T.tinta2;
      c.fillText(i.n, x, i.y - 8);
      c.font = f2;
      c.fillStyle = T.tinta;
      c.fillText(rs(i.v), x, i.y + 9);
    }
  }
  acha(e) {
    if (!this.at) return null;
    const r = this.cv.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      V = this.V,
      u = V ? y : x,
      v = V ? x : y;
    let m = null,
      md = V ? 18 : 14;
    for (const s of this.sala || []) {
      const d = Math.hypot(s.px - x, s.py - y);
      if (d < md) {
        md = d;
        m = s;
      }
    }
    if (m) return { k: 'conv', conta: m };
    const N = this.at.n;
    for (const k of ['receb', 'avenc', 'atras']) {
      const n = N[k];
      if (u >= n[0] - 2 && u <= n[0] + 40 && v >= n[1] - 2 && v <= n[2] + 2 && n[2] - n[1] > 1) return { k };
    }
    if (u >= N.conv[0] && u <= N.conv[0] + 80 && v >= N.conv[1] - 8 && v <= N.conv[2] + 8 && this.k.ab.length) return { k: 'conv' };
    for (const [k, f] of Object.entries(this.at.f)) {
      if (u < f[0] || u > f[3] || Math.max(f[2] - f[1], f[5] - f[4]) < 0.5) continue;
      const mm = (f[0] + f[3]) / 2;
      let a = 0,
        b = 1;
      for (let i = 0; i < 18; i++) {
        const c = (a + b) / 2;
        bez(f[0], mm, mm, f[3], c) < u ? (a = c) : (b = c);
      }
      const s = (a + b) / 2,
        A0 = bez(f[1], f[1], f[4], f[4], s),
        B0 = bez(f[2], f[2], f[5], f[5], s);
      if (v >= A0 - 4 && v <= B0 + 4) return { k };
    }
    return null;
  }
  aponta(e) {
    const a = this.acha(e);
    this.quente = a?.k || null;
    this.qc = a?.conta || null;
    this.cv.style.cursor = a ? 'pointer' : '';
    a ? this.dica?.(a, e.clientX, e.clientY) : Dica.fecha();
    if (reduz) this.anda(true);
  }
  solta() {
    this.quente = null;
    this.qc = null;
    Dica.fecha();
    if (reduz) this.anda(true);
  }
}
