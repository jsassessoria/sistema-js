'use strict';
/* telas: painel e pipeline */
const TELAS = {};
const peso = (a) => (a.g === 'r' ? 0 : 1);
const motivo = (c) => alertasDe(c.id).sort((a, b) => peso(a) - peso(b))[0]?.t || (c.novo ? 'Começa em fevereiro' : 'Tudo em dia');
const diaMes = (d) => `<span class="data"><b>${d}</b>jan</span>`;
const barra = (id) => `<span class="bar"><i id="${id}"></i></span>`;
const larg = (id, p) => {
  const e = $('#' + id);
  if (e) requestAnimationFrame(() => requestAnimationFrame(() => (e.style.transform = `scaleX(${lim(p, 0, 1)})`)));
};

/* ---------- painel ---------- */
const Painel = { fluxo: null, graf: null };
const dicaFluxo = (a, x, y) => {
  const k = Painel.fluxo.k;
  let h = '';
  if (a.conta) h = `<b>${esc(a.conta.o.n)}</b><p><strong>${rs(a.conta.o.v)}</strong> por mês, em ${ETAPAS[a.conta.o.e].toLowerCase()}</p>`;
  else if (a.k.startsWith('c_')) {
    const c = k.canal.find((c) => 'c_' + c.k === a.k);
    h = `<b>${c.n}</b><p><strong>${num(c.t)}</strong> ${c.t === 1 ? 'oportunidade' : 'oportunidades'}</p><p><strong>${num(c.fe)}</strong> ${c.fe === 1 ? 'fechada' : 'fechadas'}, <strong>${num(c.ab)}</strong> em conversa, <strong>${num(c.pe)}</strong> não ${c.pe === 1 ? 'avançou' : 'avançaram'}</p>`;
  } else
    h =
      {
        conv: `<b>Em conversa</b><p><strong>${pl(k.ab.length, 'empresa', 'empresas')}</strong>, ${rs(k.oppV)} por mês</p>`,
        fech: `<b>Fechados</b><p><strong>${pl(k.fech.length, 'contrato', 'contratos')}</strong>, ${rs(k.fechV)} por mês</p>`,
        perd: `<b>Não avançaram</b><p><strong>${pl(k.perd.length, 'empresa', 'empresas')}</strong> no período</p>`,
        novos: `<b>Clientes novos</b><p><strong>${rs(k.novos)}</strong> em honorários no período</p>`,
        casa: `<b>Carteira</b><p><strong>${rs(k.casa)}</strong> em honorários de quem já era cliente</p>`,
        avul: `<b>Avulsos</b><p><strong>${rs(k.avul)}</strong> em imposto de renda, aberturas e outros serviços</p>`,
        receb: `<b>Recebido</b><p><strong>${rs(k.caixa)}</strong> no período</p>`,
        avenc: `<b>A vencer</b><p><strong>${rs(k.avencer)}</strong> neste mês</p>`,
        atras: `<b>Atrasado</b><p><strong>${rs(k.atrasado)}</strong> para cobrar</p>`,
      }[a.k] || '';
  if (h) Dica.abre(h, x, y);
};

TELAS.painel = {
  nome: 'Painel',
  icone: 'painel',
  titulo: () => saudacao(),
  sub: () => (cel() ? '11 de janeiro' : 'Segunda, 11 de janeiro'),
  filtros: true,
  monta(r) {
    r.innerHTML = `<section class="fx" id="fx"><canvas role="img" aria-label="Do contato ao caixa"></canvas>
      <div class="fx-t"><h2>Do contato ao caixa</h2><p>Cada ponto é uma empresa.</p></div>
      <ul class="fx-c" id="fxC"></ul>
      <button type="button" class="kp k1" data-a="vai:pipeline"><span>Oportunidades</span><b id="kO">0</b><em id="kOs"></em></button>
      <button type="button" class="kp k2" data-a="vai:pipeline"><span>Fechados</span><b id="kF">0</b><em id="kFs"></em></button>
      <button type="button" class="kp k3" data-a="vai:caixa"><span>Caixa</span><b id="kC">R$${NB}0</b><em id="kCs"></em></button></section>
    <section class="fxn" id="faixa"><header><h2>No mercado</h2><button type="button" class="lk" data-a="vai:mercado">Ver tudo</button></header><ul id="fxL"></ul></section>
    <div class="folha dois">
      <section class="bl"><div class="cab"><h2>Entradas e saídas</h2><ul class="leg"><li class="e">Entradas</li><li class="s" id="lgS">Saídas</li></ul></div><div class="graf" id="gES"></div><p class="nota-g" id="gNo"></p></section>
      <section class="bl"><div class="cab"><h2>Semáforo da carteira</h2></div><div class="sem"><div class="casco" aria-hidden="true"></div>${['r', 'a', 'g'].map((c, i) => `<button type="button" class="lamp ${c}" style="grid-row:${i + 1}" data-a="luz:${c}" aria-label="Ver clientes: ${SITU[c].toLowerCase()}"><b id="lp${c}">0</b></button>`).join('')}<div class="grs" id="grs"></div></div></section></div>
    <div class="folha tres">
      <section class="bl"><div class="cab"><h2>Prazos de janeiro</h2><button type="button" class="lk" data-a="vai:prazos">Ver todos</button></div><ul class="prz">${OBR.map((o) => `<li><button type="button" class="refl" data-a="vai:prazos">${diaMes(o.dia)}<span class="pn">${o.n}</span><span class="pq" id="pq${o.id}"></span>${barra('pb' + o.id)}</button></li>`).join('')}</ul></section>
      <section class="bl"><div class="cab"><h2>Honorários por ramo</h2></div><div class="ram" id="ram">${Object.entries(RAMOS)
        .map(
          ([k, n]) =>
            `<button type="button" class="refl" data-a="ramo:${k}" id="rm${k}" aria-pressed="false"><span class="pn">${n}</span><span class="pq" id="rq${k}"></span>${barra('rb' + k)}</button>`,
        )
        .join('')}</div><p class="nota-g">Toque num ramo e o painel inteiro muda para ele.</p></section>
      <section class="bl"><div class="cab"><h2>Acontecendo agora</h2><button type="button" class="lk vivo" id="bVivo" data-a="vivo"></button></div><ul class="feed" id="feed"></ul></section></div>`;
    Painel.fluxo = new Fluxo($('#fx canvas'), { dica: dicaFluxo, clica: (t, id) => (t === 'opp' ? Ficha.opp(id) : abre(t)) });
    Painel.graf = new EntraSai($('#gES'), { pontos: 12 });
    this.nova = true;
    this.atualiza();
    Mercado.liga();
  },
  atualiza() {
    const k = numeros(),
      nova = this.nova;
    this.nova = false;
    Painel.fluxo.dados(k);
    const at = nova && !reduz ? [260, 720, 1080] : [0, 0, 0];
    [
      ['kO', k.opp, num],
      ['kF', k.fech.length, num],
      ['kC', k.caixa, rs],
    ].forEach(([i, v, f], n) => (at[n] ? setTimeout(() => conta($('#' + i), v, f), at[n]) : conta($('#' + i), v, f)));
    const est = cel();
    $('#kOs').textContent = k.ab.length ? `${rs(k.oppV)} por mês em conversa` : 'Nenhuma em conversa';
    $('#kFs').textContent = k.fech.length ? `${rs(k.fechV)} por mês a mais` : 'Nenhum neste período';
    $('#kCs').innerHTML =
      k.previsto > k.caixa
        ? `de ${rs(k.previsto)} previstos` +
          (est
            ? (k.avencer ? `<span class="lin"><i class="qd av2"></i>${rs(k.avencer)} a vencer</span>` : '') +
              (k.atrasado ? `<span class="lin"><i class="qd at"></i>${rs(k.atrasado)} atrasado</span>` : '')
            : '')
        : 'Tudo recebido';
    $('#fxC').innerHTML = k.canal.map((c) => `<li><b>${num(c.t)}</b> ${c.n}</li>`).join('');
    $('#fx canvas').setAttribute(
      'aria-label',
      `${k.opp} oportunidades no período: ${k.ab.length} em conversa, ${k.fech.length} fechadas e ${k.perd.length} não avançaram. Caixa: ${rs(k.caixa)} recebidos de ${rs(k.previsto)}.`,
    );
    $('#kC').classList.toggle('longo', k.caixa >= 1e5);
    const g = Painel.graf;
    g.agora = E.ramo
      ? soma(
          noRamo(E.clientes).filter((c) => c.pg === 'pago' && c.e <= JAN),
          (c) => c.h,
        )
      : recebidoJan();
    g.dados(serie(), k.ms);
    $('#lgS').hidden = !!E.ramo;
    $('#gNo').textContent = E.ramo
      ? `Só os honorários de ${RAMOS[E.ramo].toLowerCase()}. As saídas são do escritório inteiro.`
      : 'O espaço entre as linhas é o que sobrou. Janeiro tracejado é o previsto.';
    const cs = noRamo(E.clientes),
      gr = { r: [], a: [], g: [] };
    cs.forEach((c) => gr[luz(c.id)].push(c));
    for (const c in gr) conta($('#lp' + c), gr[c].length, num, 500);
    troca(
      $('#grs'),
      Object.entries(gr)
        .map(
          ([c, l], i) =>
            `<div class="gr ${c}" style="grid-row:${i + 1}"><h3>${SITU[c]}</h3><div class="pts">${l.length ? l.map((x) => `<button type="button" class="pt ${c}" data-k="c:${x.id}" data-f="c:${x.id}" data-a="cliente:${x.id}" data-d="${esc(x.n)}|${esc(motivo(x))}" aria-label="${esc(x.n)}: ${esc(motivo(x))}"></button>`).join('') : `<span class="nada">Nenhum cliente</span>`}</div></div>`,
        )
        .join(''),
    );
    for (const o of OBR) {
      const l = entregas(o.id).filter((x) => !E.ramo || x.c.r === E.ramo),
        f = l.filter((x) => x.st === 'feita').length;
      $('#pq' + o.id).textContent = l.length ? `${f} de ${l.length}` : 'Nenhum';
      larg('pb' + o.id, l.length ? f / l.length : 0);
    }
    const rv = Object.keys(RAMOS).map((q) => [
        q,
        soma(
          E.clientes.filter((c) => c.r === q && c.e <= JAN),
          (c) => c.h,
        ),
      ]),
      mx = Math.max(...rv.map((v) => v[1]));
    for (const [q, v] of rv) {
      $('#rq' + q).textContent = rs(v);
      larg('rb' + q, v / mx);
      const b = $('#rm' + q);
      b.setAttribute('aria-pressed', E.ramo === q);
      b.classList.toggle('fora', !!E.ramo && E.ramo !== q);
    }
    this.novidades();
  },
  novidades() {
    const f = $('#feed');
    if (f)
      troca(
        f,
        E.feed
          .slice(0, 6)
          .map((x) => `<li data-k="${x.id}"><i>${ico(x.i)}</i><span>${esc(x.t)}</span><time>${x.h}</time></li>`)
          .join(''),
      );
    Vivo.botao();
  },
  sai() {
    Painel.fluxo?.fim();
    Painel.graf?.fim();
    Painel.fluxo = Painel.graf = null;
  },
};

/* ---------- pipeline ---------- */
const diasTxt = (d) => (d === 0 ? 'hoje' : d === 1 ? 'há 1 dia' : `há ${d} dias`);
const cartao = (o) =>
  `<article class="cart refl${o.d >= 5 ? ' par' : ''}" data-k="o:${o.id}" data-id="${o.id}"><h3><button type="button" class="cobre" data-a="opp:${o.id}" data-f="o:${o.id}">${esc(o.n)}</button></h3><p>${esc(o.px)}</p><footer><b>${rs(o.v)}</b><span>${CANAIS[o.c]}, ${diasTxt(o.d)}</span><button type="button" class="av" data-a="avanca:${o.id}" data-f="v:${o.id}" aria-label="Passar ${esc(o.n)} para ${ETAPAS[o.e + 1].toLowerCase()}" data-d="Passar para ${ETAPAS[o.e + 1].toLowerCase()}">${ico('seta')}</button></footer></article>`;
const cartaoF = (c) =>
  `<article class="cart fechado refl" data-k="${c.novo ? 'o:' + c.id.slice(2) : 'f:' + c.id}"><h3><button type="button" class="cobre" data-a="cliente:${c.id}">${esc(c.n)}</button></h3><p>${c.novo ? 'Honorário a partir de fevereiro' : 'Primeiro honorário em 20 de janeiro'}</p><footer><b>${rs(c.h)}</b><span>${CANAIS[c.canal]}</span><i class="selo">${ico('ok')}</i></footer></article>`;
TELAS.pipeline = {
  nome: 'Pipeline',
  icone: 'pipeline',
  titulo: () => 'Pipeline',
  sub: () => (cel() ? `${abertas().length} em conversa` : 'Arraste o cartão de uma etapa para a outra'),
  monta(r) {
    r.innerHTML = `<div class="tira"><div><b id="p1">0</b><span>por mês em conversa</span></div><div><b id="p2">0</b><span id="p2s"></span></div><div><b id="p3">0%</b><span>fecharam, em 12 meses</span></div></div>
      <div class="trilho" id="ppT" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i class="t${i}"></i>`).join('')}</div>
      <nav class="abas" id="ppA" aria-label="Etapas">${ETAPAS.map((n, i) => `<button type="button" class="refl" data-a="etapa:${i}">${n} <b></b></button>`).join('')}</nav>
      <div class="quadro" id="ppQ" tabindex="0" role="group" aria-label="Etapas do pipeline"></div>`;
    const q = $('#ppQ');
    Arrasta.liga(q);
    q.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(this.sq);
        this.sq = requestAnimationFrame(() => this.aba());
      },
      { passive: true },
    );
    q.addEventListener('keydown', (e) => {
      if (e.target !== q) return;
      const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (p) {
        e.preventDefault();
        this.leva(lim((this.et || 0) + p, 0, 4));
      }
    });
    this.atualiza();
  },
  leva(i) {
    const q = $('#ppQ'),
      c = q?.children[i];
    if (c) q.scrollTo({ left: c.offsetLeft - q.children[0].offsetLeft, behavior: reduz ? 'auto' : 'smooth' });
  },
  aba() {
    const q = $('#ppQ');
    if (!q?.children.length) return;
    const w = q.children[1].offsetLeft - q.children[0].offsetLeft;
    const fim = q.scrollLeft >= q.scrollWidth - q.clientWidth - 4;
    const et = fim ? 4 : Math.round(q.scrollLeft / w);
    $$('#ppA button').forEach((b, i) => {
      b.toggleAttribute('data-on', i === et);
      if (i === et && et !== this.et && b.offsetWidth)
        b.parentElement.scrollTo({ left: b.offsetLeft - 60, behavior: reduz ? 'auto' : 'smooth' });
    });
    this.et = et;
  },
  atualiza() {
    const ab = abertas(),
      k = numeros('mes'),
      a = numeros('ano'),
      nv = E.clientes.filter((c) => c.e >= JAN).reverse();
    conta(
      $('#p1'),
      soma(ab, (o) => o.v),
      rs,
    );
    conta($('#p2'), nv.length);
    $('#p2s').textContent = `${nv.length === 1 ? 'fechado' : 'fechados'} em janeiro, ${rs(soma(nv, (c) => c.h))} por mês`.replace(
      cel() ? ' em janeiro' : '\0',
      '',
    );
    conta($('#p3'), Math.round(a.conv * 100), (v) => v + '%');
    $('#subt').textContent = this.sub();
    $$('#ppT i').forEach(
      (e, i) =>
        (e.style.flexGrow =
          soma(
            ab.filter((o) => o.e === i),
            (o) => o.v,
          ) || 0.0001),
    );
    troca(
      $('#ppQ'),
      ETAPAS.map((n, i) => {
        const l = i < 4 ? ab.filter((o) => o.e === i) : nv,
          v = soma(l, (o) => (i < 4 ? o.v : o.h));
        return `<section class="col" data-e="${i}" aria-label="${n}"><header><i class="t${i}"></i><h2>${n}</h2><span>${l.length}</span><em>${rs(v)}</em></header><div class="pilha">${l.map(i < 4 ? cartao : cartaoF).join('') || `<p class="vazio">${i < 4 ? 'Nenhuma empresa aqui' : 'Nenhum contrato ainda'}</p>`}</div></section>`;
      }).join(''),
    );
    $$('#ppA button b').forEach((b, i) => (b.textContent = i < 4 ? ab.filter((o) => o.e === i).length : nv.length));
    this.aba();
  },
};

/* arrastar com mouse ou com o dedo (segure um instante) */
const Arrasta = {
  d: null,
  liga(q) {
    q.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const c = e.target.closest('.cart[data-id]');
      if (!c || e.target.closest('.av')) return;
      const toque = e.pointerType !== 'mouse';
      this.d = { q, c, id: c.dataset.id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pid: e.pointerId, on: false, toque };
      if (toque) this.d.sg = setTimeout(() => this.pega(), 240);
    });
    q.addEventListener(
      'touchmove',
      (e) => {
        if (this.d?.on) e.preventDefault();
      },
      { passive: false },
    );
    q.addEventListener('contextmenu', (e) => {
      if (this.d?.toque) e.preventDefault();
    });
    q.addEventListener(
      'click',
      (e) => {
        if (this.pulou) {
          e.preventDefault();
          e.stopPropagation();
          this.pulou = false;
        }
      },
      true,
    );
  },
  pega() {
    const d = this.d;
    if (!d || d.on || !d.c.isConnected) return (this.d = null);
    d.on = true;
    const r = d.c.getBoundingClientRect();
    d.r = r;
    const g = (d.g = d.c.cloneNode(true));
    g.className = 'cart fant';
    g.style.cssText = `width:${r.width}px;left:${r.left}px;top:${r.top}px`;
    document.body.append(g);
    d.c.classList.add('oco');
    d.q.classList.add('mov');
    d.vx = 0;
    try {
      if (d.toque) navigator.vibrate?.(12);
    } catch {}
    this.leva(d.x, d.y);
    this.passo();
  },
  leva(x, y) {
    const d = this.d;
    d.vx = d.vx * 0.7 + (x - d.x) * 0.3;
    d.x = x;
    d.y = y;
    d.g.style.transform = `translate(${x - d.x0}px,${y - d.y0}px) rotate(${lim(d.vx * 0.9, -7, 7) + 1.5}deg) scale(1.03)`;
    const cols = $$('.col', d.q);
    let m = null;
    for (const c of cols) {
      const r = c.getBoundingClientRect();
      if (x >= r.left - 8 && x <= r.right + 8) m = c;
    }
    cols.forEach((c) => c.classList.toggle('alvo', c === m && +c.dataset.e !== opp(d.id)?.e));
    d.m = m;
  },
  passo() {
    const d = this.d;
    if (!d?.on) return;
    const r = d.q.getBoundingClientRect(),
      b = 54;
    let v = 0;
    if (d.x < r.left + b) v = -(r.left + b - d.x) / 4;
    else if (d.x > r.right - b) v = (d.x - r.right + b) / 4;
    if (v && d.q.scrollWidth > d.q.clientWidth + 2) {
      d.q.scrollLeft += lim(v, -13, 13);
      this.leva(d.x, d.y);
    }
    this.r = requestAnimationFrame(() => this.passo());
  },
  solta(cancela) {
    const d = this.d;
    if (!d) return;
    clearTimeout(d.sg);
    this.d = null;
    if (!d.on) return;
    cancelAnimationFrame(this.r);
    this.pulou = true;
    setTimeout(() => (this.pulou = false), 60);
    d.q.classList.remove('mov');
    $$('.col', d.q).forEach((c) => c.classList.remove('alvo'));
    const e = d.m ? +d.m.dataset.e : -1,
      o = opp(d.id),
      muda = !cancela && o && e >= 0 && e !== o.e;
    const r = d.g.getBoundingClientRect();
    d.g.remove();
    d.c.classList.remove('oco');
    if (muda) moverOpp(d.id, e, r);
    else if (!reduz) {
      const f = d.c.getBoundingClientRect();
      d.c.animate([{ transform: `translate(${r.left - f.left}px,${r.top - f.top}px) rotate(2deg)` }, { transform: 'none' }], {
        duration: 300,
        easing: 'cubic-bezier(.2,.9,.2,1)',
      });
    }
  },
};
addEventListener('pointermove', (e) => {
  const d = Arrasta.d;
  if (!d || e.pointerId !== d.pid) return;
  if (!d.on) {
    const m = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
    if (d.toque) {
      if (m > 9) {
        clearTimeout(d.sg);
        Arrasta.d = null;
      }
      return;
    }
    if (m < 5) return;
    Arrasta.pega();
  }
  if (Arrasta.d) Arrasta.leva(e.clientX, e.clientY);
});
addEventListener('pointerup', (e) => {
  if (Arrasta.d?.pid === e.pointerId) Arrasta.solta();
});
addEventListener('pointercancel', (e) => {
  if (Arrasta.d?.pid === e.pointerId) Arrasta.solta(true);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && Arrasta.d?.on) Arrasta.solta(true);
});

/* muda de etapa; se fechou, comemora e abre as tarefas de entrada */
function moverOpp(id, e, de) {
  const o = opp(id);
  if (!o) return;
  const n = o.n,
    v = o.v;
  if (e === 4)
    faz(
      `${n} fechou. ${rs(v)} por mês a partir de fevereiro, e 4 tarefas de entrada criadas.`,
      () => {
        A.fecha(id);
        A.noticia('novo', `${n} fechou contrato`);
        avisaTelas();
      },
      { som: 'novo', ms: 7000 },
    );
  else faz(`${n} foi para ${ETAPAS[e].toLowerCase()}`, () => A.move(id, e));
  const c = $(`.cart[data-k="o:${CSS.escape(id)}"]`);
  if (!c) return;
  if (innerWidth < 1100) TELAS.pipeline.leva(+c.closest('.col').dataset.e);
  if (!reduz) {
    if (de) {
      const f = c.getBoundingClientRect();
      c.getAnimations().forEach((a) => a.cancel());
      c.animate([{ transform: `translate(${de.left - f.left}px,${de.top - f.top}px) rotate(3deg)` }, { transform: 'none' }], {
        duration: 380,
        easing: 'cubic-bezier(.2,1.1,.3,1)',
      });
    }
    if (e === 4) setTimeout(() => festa(c), de ? 300 : 420);
  }
}
/* poeira dourada saindo do cartão que fechou */
function festa(el) {
  if (reduz || !el.isConnected) return;
  const r = el.getBoundingClientRect(),
    cv = document.createElement('canvas'),
    d = Math.min(2, devicePixelRatio || 1);
  cv.className = 'festa';
  cv.width = innerWidth * d;
  cv.height = innerHeight * d;
  document.body.append(cv);
  const c = cv.getContext('2d');
  c.scale(d, d);
  const p = Array.from({ length: 70 }, () => {
    const a = Math.random() * 6.283,
      v = 70 + Math.random() * 250,
      x = r.left + Math.random() * r.width,
      y = r.top + Math.random() * r.height;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 110, r: 1.2 + Math.random() * 3, g: Math.random() };
  });
  el.classList.add('brilha');
  setTimeout(() => el.classList.remove('brilha'), 1400);
  let t0 = performance.now(),
    u = t0;
  const q = (t) => {
    const T = (t - t0) / 1300,
      dt = Math.min(0.04, (t - u) / 1000);
    u = t;
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (T >= 1) return cv.remove();
    for (const b of p) {
      b.vy += 300 * dt;
      b.vx *= 0.985;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      c.globalAlpha = (1 - T) * (0.5 + b.g * 0.5);
      c.fillStyle = cor(b.g > 0.45 ? TEMA.cor.ouro : TEMA.cor.ouroF, 1);
      c.beginPath();
      c.arc(b.x, b.y, b.r * (1 - T * 0.5), 0, 7);
      c.fill();
    }
    requestAnimationFrame(q);
  };
  requestAnimationFrame(q);
  setTimeout(() => cv.remove(), 2200);
}
