'use strict';
/* moldura do sistema: menu, tema, busca, fichas, formulários e a simulação ao vivo */
let atual = '',
  mexeu = 0;
const ORDEM = ['painel', 'pipeline', 'alertas', 'tarefas', 'clientes', 'prazos', 'notas', 'caixa', 'mercado'],
  BASE = ['painel', 'pipeline', 'alertas', 'tarefas'];
const guarda = (k, v) => {
  try {
    v === undefined ? (v = localStorage.getItem(k)) : localStorage.setItem(k, v);
    return v;
  } catch {
    return null;
  }
};

/* desfazer guarda uma cópia do estado antes de mexer */
function volta(antes) {
  const { per, ramo } = E;
  E = JSON.parse(antes);
  E.per = per;
  E.ramo = ramo;
  avisaTelas('volta');
}
function faz(txt, fn, op = {}) {
  const antes = JSON.stringify(E);
  fn();
  Avisos.mostra(txt, { acao: () => volta(antes), ...op });
}

/* ---------- menu e telas ---------- */
const contaSelo = (n) =>
  ({
    alertas: () => E.alertas.length,
    tarefas: () => E.tarefas.filter((t) => t.dia === HOJE && !t.ok).length,
    notas: () => E.notas.filter((n) => n.st === 'pronta' || n.st === 'pedido').length,
  })[n]?.() || 0;
function selos() {
  for (const e of $$('[data-selo]')) {
    const v = contaSelo(e.dataset.selo);
    if (e.textContent !== String(v)) {
      if (e.textContent && !reduz)
        e.animate([{ transform: 'scale(1.45)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      e.textContent = v;
    }
    e.hidden = !v;
  }
}
function montaMenu() {
  const it = (n, b) =>
    `<button type="button" class="mi refl" data-a="vai:${n}" data-m="${n}" data-d="${TELAS[n].nome}">${ico(TELAS[n].icone)}<span>${TELAS[n].nome}</span><b class="sl${n === 'alertas' ? ' q' : ''}" data-selo="${n}" hidden></b></button>`;
  $('#menu').innerHTML = '<i class="pilula"></i>' + ORDEM.map((n) => it(n)).join('');
  $('#gavMenu').innerHTML = '<i class="pilula"></i>' + ORDEM.map((n) => it(n)).join('');
  $('#base').innerHTML =
    '<i class="pilula"></i>' +
    BASE.map((n) => it(n)).join('') +
    `<button type="button" class="mi refl" data-a="menu" data-m="mais">${ico('menu')}<span>Menu</span></button>`;
  for (const e of $$('#base [data-d]')) e.removeAttribute('data-d');
  for (const e of $$('#gavMenu [data-d]')) e.removeAttribute('data-d');
}
/* a pílula dourada escorrega até o item escolhido */
function pilulas(seco) {
  for (const n of [$('#menu'), $('#gavMenu'), $('#base')]) {
    const p = $('.pilula', n),
      nome = n.id === 'base' && !BASE.includes(atual) ? 'mais' : atual,
      a = $(`[data-m="${nome}"]`, n);
    $$('.mi', n).forEach((b) => (b === a ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    if (!a || !a.offsetWidth) continue;
    if (seco) p.style.transition = 'none';
    p.style.width = a.offsetWidth + 'px';
    p.style.height = a.offsetHeight + 'px';
    p.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
    p.style.opacity = 1;
    if (seco) {
      p.offsetWidth;
      p.style.transition = '';
    }
  }
}
function abre(nome) {
  if (!TELAS[nome]) nome = 'painel';
  if (nome === atual) return $('#gaveta').open && fechaDlg($('#gaveta'));
  const primeira = !atual;
  Dica.fecha();
  TELAS[atual]?.sai?.();
  atual = nome;
  const T = TELAS[nome],
    r = $('#tela');
  document.body.dataset.tela = nome;
  $('#tit').textContent = T.titulo();
  $('#subt').textContent = T.sub();
  $('#fil').hidden = !T.filtros;
  const [m1, m2] = T.marca || ['Dados de exemplo', 'Exemplo'];
  $('.ex .lg').textContent = m1;
  $('.ex .ct').textContent = m2;
  r.className = 'tela t-' + nome;
  r.innerHTML = '';
  T.monta(r);
  if ($('#gaveta').open) fechaDlg($('#gaveta'));
  pilulas(primeira);
  filtros();
  scrollTo(0, 0);
  if (!primeira && !reduz)
    r.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: 'ease-out' },
    );
  document.title = `${T.nome}, Sistema da JS`;
  if (!primeira)
    try {
      if (location.hash !== '#' + nome) location.hash = nome;
    } catch {}
}
function filtros() {
  const c = $('#chR');
  c.hidden = !E.ramo;
  if (E.ramo)
    c.innerHTML = `<span class="lg">Só ${RAMOS[E.ramo].toLowerCase()}</span><span class="ct">${RAMOS[E.ramo]}</span>${ico('fechar')}`;
  $$('#per button').forEach((b) => {
    const on = b.dataset.p === E.per;
    b.setAttribute('aria-pressed', on);
    if (on) {
      const p = $('#per .pil');
      p.style.width = b.offsetWidth + 'px';
      p.style.transform = `translateX(${b.offsetLeft}px)`;
    }
  });
}

/* ---------- tema: branco ou escuro ---------- */
function pintaTema(t) {
  document.documentElement.dataset.tema = t;
  TEMA.le();
  Painel.fluxo?.tema();
  $$('[data-t]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === t));
  for (const b of $$('.b-tema')) {
    b.innerHTML = ico(t === 'claro' ? 'lua' : 'sol');
    b.setAttribute('aria-label', t === 'claro' ? 'Deixar escuro' : 'Deixar branco');
  }
  $('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor);
  requestAnimationFrame(() =>
    $$('.tema').forEach((g) => {
      const a = $(`[data-t="${t}"]`, g),
        p = $('.pil', g);
      if (a.offsetWidth) {
        p.style.width = a.offsetWidth + 'px';
        p.style.transform = `translateX(${a.offsetLeft}px)`;
      }
    }),
  );
}
function mudaTema(t, ev) {
  const h = document.documentElement;
  if (t === 'troca') t = h.dataset.tema === 'claro' ? 'escuro' : 'claro';
  if (h.dataset.tema === t) return;
  guarda('js-tema', t);
  if (!document.startViewTransition || reduz || document.hidden) return pintaTema(t);
  /* o tema novo abre num círculo, a partir do botão */
  const b = ev?.target?.closest?.('button')?.getBoundingClientRect(),
    x = b ? b.left + b.width / 2 : innerWidth,
    y = b ? b.top + b.height / 2 : 0,
    R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  h.classList.add('virando');
  const v = document.startViewTransition(() => pintaTema(t));
  v.ready
    .then(() =>
      h.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(.45,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {});
  v.finished.finally(() => h.classList.remove('virando'));
}

/* ---------- reflexo dourado que segue o ponteiro ---------- */
let rq = 0;
const reflete = (e, alvo) => {
  const g = alvo.closest('.refl-g'),
    l = g ? $$('.refl', g) : [alvo];
  for (const x of l) {
    const r = x.getBoundingClientRect();
    x.style.setProperty('--x', (e.clientX - r.left).toFixed(1) + 'px');
    x.style.setProperty('--y', (e.clientY - r.top).toFixed(1) + 'px');
  }
};
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch' || rq) return;
    const a = e.target.closest?.('.refl,.refl-g');
    if (!a) return;
    rq = requestAnimationFrame(() => {
      rq = 0;
      reflete(e, a);
    });
  },
  { passive: true },
);
addEventListener(
  'pointerdown',
  (e) => {
    mexeu = performance.now();
    const a = e.target.closest?.('.refl');
    if (!a || e.pointerType === 'mouse') return;
    reflete(e, a);
    a.classList.add('toque');
    setTimeout(() => a.classList.remove('toque'), 520);
  },
  { passive: true },
);
/* dicas simples por atributo: data-d="título|texto" */
const dicaDe = (e, x, y) => {
  const [t, s] = e.dataset.d.split('|');
  Dica.abre(s ? `<b>${esc(t)}</b><p>${esc(s)}</p>` : esc(t), x, y);
};
addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return;
  const a = e.target.closest?.('[data-d]');
  if (!a) {
    if (e.target.closest?.('canvas,svg.es')) return;
    return Dica.fecha();
  }
  if (a.closest('#menu') && !document.body.classList.contains('fino') && innerWidth >= 1100) return;
  dicaDe(a, e.clientX, e.clientY);
});
addEventListener('focusin', (e) => {
  const a = e.target.closest?.('.pt[data-d],.me[data-d],.moe[data-d]');
  if (a && a.matches(':focus-visible')) {
    const r = a.getBoundingClientRect();
    dicaDe(a, r.right, r.top);
  }
});
addEventListener('focusout', () => Dica.fecha());
addEventListener('scroll', () => Dica.fecha(), { passive: true });

/* ---------- janelas ---------- */
const dlgs = () => $$('dialog[open]');
function abreDlg(d, foco) {
  Dica.fecha();
  if (!d.open) d.showModal();
  Avisos.lugar();
  d.offsetWidth;
  d.classList.add('on');
  if (foco) foco.focus({ preventScroll: true });
}
function fechaDlg(d) {
  d = d || dlgs().pop();
  if (!d?.open || d.saindo) return;
  d.saindo = true;
  d.classList.remove('on');
  setTimeout(
    () => {
      d.saindo = false;
      d.close();
      Avisos.lugar();
      if (d.id === 'ficha') Ficha.q = null;
    },
    reduz ? 0 : 260,
  );
}
for (const d of $$('dialog')) {
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    fechaDlg(d);
  });
  d.addEventListener('pointerdown', (e) => {
    if (e.target === d) fechaDlg(d);
  });
}

/* ficha do cliente e da oportunidade */
const notasMes = (c) =>
  E.notas.filter((n) => n.de === c.id && n.st === 'emitida').length + (c.g === 'mei' || c.e >= JAN ? 0 : 2 + (c.h % 5));
const Ficha = {
  q: null,
  m: null,
  fora: new Set(),
  cliente(id) {
    if (cliente(id)) this.mostra(['cliente', id]);
  },
  opp(id) {
    const o = opp(id);
    if (!o) return;
    o.e === 4 ? this.cliente('c_' + id) : this.mostra(['opp', id]);
  },
  aviso(id) {
    this.fora = new Set();
    this.mostra(['aviso', id]);
  },
  mostra(q) {
    this.q = q;
    this.m = null;
    this.pinta();
    if (q[0] === 'aviso') this.contaAviso();
    const d = $('#ficha');
    d.firstElementChild.scrollTop = 0;
    for (const x of dlgs()) if (x !== d) x.close();
    abreDlg(d, $('.fecha', d));
  },
  renova() {
    if (!this.q || !$('#ficha').open) return;
    const [t, id] = this.q;
    if (t === 'aviso') return;
    if (t === 'opp' && (!opp(id) || opp(id).e === 4))
      return opp(id) ? ((this.q = ['cliente', 'c_' + id]), this.pinta()) : fechaDlg($('#ficha'));
    if (t === 'cliente' && !cliente(id)) return fechaDlg($('#ficha'));
    this.pinta();
  },
  pinta() {
    const [t, id] = this.q,
      f = $('#ficha .fc'),
      y = f.scrollTop;
    troca(f, t === 'cliente' ? this.hCli(cliente(id)) : t === 'opp' ? this.hOpp(opp(id)) : this.hAviso(noticia(id)));
    f.scrollTop = y;
  },
  topo: (s, t, p) =>
    `<header>${s}<div><h2 id="fcT">${esc(t)}</h2><p>${esc(p)}</p></div><button type="button" class="ib fecha refl" data-a="fecha" data-f="fecha" aria-label="Fechar">${ico('fechar')}</button></header>`,
  hCli(c) {
    const al = alertasDe(c.id).sort((a, b) => peso(a) - peso(b)),
      por = (x) => al.find((a) => a.tipo === x),
      l = [];
    const add = (tipo, n, txt) => {
      const a = por(tipo);
      l.push([tipo, n, a ? a.t : txt, a ? a.g : 'g', a]);
    };
    const das = feitosDe('das').has(c.id);
    add('receita', 'Receita', c.novo ? 'Falta fazer a procuração' : 'Nada em aberto, conferida hoje');
    add(
      'guia',
      'Guias',
      c.e >= JAN
        ? 'A primeira guia vence em fevereiro'
        : c.g === 'pre'
          ? 'PIS e Cofins vence dia 25'
          : das
            ? 'DAS de dezembro enviado'
            : 'DAS de dezembro vence dia 20',
    );
    add('doc', 'Documentos', c.e >= JAN ? 'Esperando os do contador anterior' : 'Os de dezembro já chegaram');
    l.push([
      'notas',
      'Notas',
      ((n) => (n ? `${n === 1 ? '1 emitida' : `${n} emitidas`} em janeiro` : 'Nenhuma em janeiro'))(notasMes(c)),
      'g',
    ]);
    add(
      'hon',
      'Honorário',
      c.pg === 'pago'
        ? `${rs(c.h)}, pago no dia ${c.dia}`
        : c.pg === 'avencer'
          ? `${rs(c.h)}, vence no dia ${c.dia}`
          : c.pg === 'comeca'
            ? `${rs(c.h)}, a partir de fevereiro`
            : `${rs(c.h)} em atraso`,
    );
    add('cert', 'Certificado', c.cert ? `Vale até ${c.cert}` : 'MEI não precisa');
    const m = al.find((a) => a.id === this.m) || al[0],
      pe = `${REGIMES[c.g]}, ${c.f ? pl(c.f, 'funcionário', 'funcionários') : 'sem funcionários'}`;
    return `${this.topo(sinal(luz(c.id), 34), c.n, pe)}<ul class="area">${l.map(([tp, n, tx, cr, a]) => `<li data-k="ar:${tp}">${sinal(cr, 22)}<div><b>${n}</b><span>${esc(tx)}</span></div>${a ? `<button type="button" class="bt refl" data-a="resolver:${a.id}" data-f="ar:${tp}">Resolver</button>` : ''}</li>`).join('')}</ul>
      <section class="zap">${al.length > 1 ? `<div class="quais" role="group" aria-label="Qual mensagem">${al.map((a) => `<button type="button" class="refl" data-a="qualmsg:${a.id}" aria-pressed="${a === m}">${TIPOS[a.tipo][0]}</button>`).join('')}</div>` : ''}${m ? mensagem(m) : `<div class="msg"><label for="m_ok">Mensagem para ${esc(c.ct)}</label><textarea id="m_ok" rows="3">Oi, ${esc(c.ct)}! ${c.novo || c.e >= JAN ? 'Que bom ter vocês com a gente. Separei a lista do que preciso para começar.' : `Passando para contar que está tudo em dia com ${esc(c.n)}. Qualquer novidade eu aviso.`}</textarea><div class="acs"><button type="button" class="bt cheio refl" data-a="enviarok:${c.id}">${ico('zap')}Enviar no WhatsApp</button><button type="button" class="bt refl" data-a="copiar:m_ok">Copiar</button></div></div>`}</section>`;
  },
  hAviso(n) {
    const l = afetados(n);
    return `${this.topo(`<i class="ini">${ico('zap')}</i>`, l.length === 1 ? 'Avisar 1 cliente' : `Avisar ${l.length} clientes`, n.t)}
      <section class="zap"><div class="msg"><label for="m_av">Mensagem</label><textarea id="m_av" rows="6">${esc(n.msg)}</textarea><p class="nota-g">[nome] vira o nome de quem recebe, como em “Oi, ${esc(l[0].ct)}!”.</p><div class="acs"><button type="button" class="bt cheio refl" data-a="mandaN:${esc(n.id)}" id="avB"></button><button type="button" class="bt refl" data-a="copiar:m_av">Copiar</button></div></div>
      <h3 class="gt">Quem recebe</h3><div class="rcb">${l.map((c) => `<button type="button" class="refl" data-a="recebe:${c.id}" aria-pressed="true">${esc(c.n)}</button>`).join('')}</div><p class="nota-g">Toque num nome para tirar da lista.</p></section>`;
  },
  contaAviso() {
    const b = $('#avB'),
      n = afetados(noticia(this.q[1])).length - this.fora.size;
    b.disabled = !n;
    b.innerHTML = `${ico('zap')}${n ? `Enviar para ${n === 1 ? '1 cliente' : n + ' clientes'}` : 'Escolha alguém'}`;
  },
  hOpp(o) {
    return `${this.topo(`<i class="ini">${esc(o.n[0])}</i>`, o.n, `${RAMOS[o.r]}, falar com ${o.ct || 'o dono'}`)}
      <div class="passos" role="group" aria-label="Etapa">${ETAPAS.map((n, i) => `<button type="button" class="${i < o.e ? 'foi' : i === o.e ? 'aqui' : ''}" data-a="irpara:${o.id},${i}" data-f="ps${i}"${i === o.e ? ' aria-current="step"' : ''}><i></i><span>${n}</span></button>`).join('')}</div>
      <dl class="dados"><div><dt>Honorário</dt><dd>${rs(o.v)} por mês</dd></div><div><dt>Chegou por</dt><dd>${CANAIS[o.c]}</dd></div><div><dt>Nesta etapa</dt><dd>${o.d === 0 ? 'Desde hoje' : pl(o.d, 'dia', 'dias')}</dd></div><div class="tudo"><dt>Próximo passo</dt><dd>${esc(o.px)}</dd></div></dl>
      <section class="docs"><h3>Um cadastro só, três documentos</h3><div class="fls${o.docs ? ' pronto' : ''}">${['Proposta', 'Contrato', 'Manual'].map((n) => `<div><svg viewBox="0 0 58 72" aria-hidden="true"><path class="f" d="M3 7a4 4 0 0 1 4-4h31l17 17v45a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path class="d" d="M38 3v17h17"/><path class="l" pathLength="1" d="M14 34h30"/><path class="l" pathLength="1" d="M14 43h30"/><path class="l" pathLength="1" d="M14 52h18"/></svg><b>${n}</b></div>`).join('')}</div><button type="button" class="bt refl" data-a="docs:${o.id}" data-f="docs"${o.docs ? ' disabled' : ''}>${o.docs ? `${ico('ok')}Documentos prontos` : 'Gerar os três documentos'}</button></section>
      <footer><button type="button" class="bt cheio refl" data-a="avanca:${o.id}" data-f="av">${o.e === 3 ? 'Fechar contrato' : `Passar para ${ETAPAS[o.e + 1].toLowerCase()}`}${ico('seta')}</button><button type="button" class="bt refl" data-a="perde:${o.id}">Não avançou</button></footer>`;
  },
};

/* ---------- busca ---------- */
const Busca = {
  i: 0,
  l: [],
  abre() {
    const d = $('#busca'),
      c = $('#bsI');
    c.value = '';
    this.vai('');
    for (const x of dlgs()) if (x !== d) x.close();
    abreDlg(d, c);
  },
  vai(t) {
    const q = limpo(t.trim()),
      tem = (s) => q.split(/\s+/).every((p) => limpo(s).includes(p));
    const tl = ORDEM.map((n) => ({ i: TELAS[n].icone, t: TELAS[n].nome, s: 'Tela', a: 'vai:' + n }));
    const todos = q
      ? [
          ...tl,
          ...E.clientes.map((c) => ({ i: 'clientes', t: c.n, s: motivo(c), a: 'cliente:' + c.id })),
          ...abertas().map((o) => ({ i: 'pipeline', t: o.n, s: `${ETAPAS[o.e]}, ${rs(o.v)} por mês`, a: 'opp:' + o.id })),
          ...E.tarefas.filter((x) => !x.ok).map((x) => ({ i: 'tarefas', t: x.t, s: DIA[x.dia] || '', a: 'vai:tarefas' })),
          ...noticias().map((x) => ({ i: 'mercado', t: x.t, s: x.fonte || 'Notícia', a: 'noticia:' + x.id })),
        ]
          .filter((x) => tem(x.t + ' ' + x.s))
          .sort((a, b) => (limpo(a.t).startsWith(q) ? 0 : 1) - (limpo(b.t).startsWith(q) ? 0 : 1))
          .slice(0, 8)
      : tl;
    this.l = todos;
    this.i = 0;
    this.pinta(q);
  },
  pinta(q) {
    $('#bsL').innerHTML =
      this.l
        .map(
          (x, i) =>
            `<li id="bs${i}" role="option" aria-selected="${i === this.i}"><button type="button" tabindex="-1" class="refl" data-a="${x.a}">${ico(x.i)}<b>${esc(x.t)}</b><span>${esc(x.s)}</span></button></li>`,
        )
        .join('') || `<li class="vazio">Nada com esse nome</li>`;
    $('#bsI').setAttribute('aria-activedescendant', this.l.length ? 'bs' + this.i : '');
  },
  tecla(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      return fechaDlg($('#busca'));
    }
    const p = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (p && this.l.length) {
      e.preventDefault();
      this.i = (this.i + p + this.l.length) % this.l.length;
      $$('#bsL li').forEach((l, i) => l.setAttribute('aria-selected', i === this.i));
      $('#bsI').setAttribute('aria-activedescendant', 'bs' + this.i);
      $('#bs' + this.i)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      $('#bs' + this.i + ' button')?.click();
    }
  },
};

/* ---------- novo ---------- */
const lerValor = (s) => {
  s = String(s).replace(/[^\d.,]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const v = parseFloat(s);
  return isFinite(v) ? Math.round(v * 100) / 100 : 0;
};
const Novo = {
  t: 'opp',
  sinal: 1,
  rot: { opp: 'Oportunidade', tarefa: 'Tarefa', lanc: 'Lançamento' },
  abre(t) {
    this.t = t || { tarefas: 'tarefa', caixa: 'lanc' }[atual] || 'opp';
    this.pinta();
    const d = $('#form');
    for (const x of dlgs()) if (x !== d) x.close();
    abreDlg(d, cel() ? $('.fecha', d) : $('#form input'));
  },
  campo: (id, n, h) => `<div class="cp"><label for="${id}">${n}</label>${h}<p class="er" id="${id}_e" hidden></p></div>`,
  sel: (id, o) =>
    `<select id="${id}">${Object.entries(o)
      .map(([k, v]) => `<option value="${k}">${v}</option>`)
      .join('')}</select>`,
  pinta() {
    const c = this.campo,
      i = (id, x = '') => `<input id="${id}" autocomplete="off" ${x}>`;
    const corpo = {
      opp: () =>
        c('nO_n', 'Empresa', i('nO_n', 'maxlength="60"')) +
        `<div class="par2">${c('nO_v', 'Honorário por mês', i('nO_v', 'inputmode="decimal" placeholder="R$ 650"'))}${c('nO_ct', 'Falar com', i('nO_ct', 'maxlength="40"'))}</div><div class="par2">${c('nO_c', 'Chegou por', this.sel('nO_c', CANAIS))}${c('nO_r', 'Ramo', this.sel('nO_r', RAMOS))}</div>`,
      tarefa: () =>
        c('nT_t', 'O que fazer', i('nT_t', 'maxlength="120"')) +
        `<div class="par2">${c('nT_d', 'Quando', this.sel('nT_d', Object.fromEntries([11, 12, 13, 14, 15, 18, 20].map((d) => [d, DIA[d]]))))}${c('nT_q', 'Quem faz', this.sel('nT_q', { Jessica: 'Jessica', Auxiliar: 'Auxiliar' }))}</div>`,
      lanc: () =>
        `<div class="seg largo" id="sgL"><button type="button" data-a="sinal:1" aria-pressed="${this.sinal > 0}">${ico('entra')}Entrada</button><button type="button" data-a="sinal:-1" aria-pressed="${this.sinal < 0}">${ico('sai')}Saída</button></div>` +
        c('nL_t', 'Descrição', i('nL_t', 'maxlength="60"')) +
        c('nL_v', 'Valor', i('nL_v', 'inputmode="decimal" placeholder="R$ 0,00"')),
    }[this.t]();
    $('#form .fm').innerHTML =
      `<header><h2 id="fmT">Novo</h2><button type="button" class="ib fecha refl" data-a="fecha" aria-label="Fechar">${ico('fechar')}</button></header><div class="seg largo">${Object.entries(
        this.rot,
      )
        .map(([k, n]) => `<button type="button" data-a="novo:${k}" aria-pressed="${k === this.t}">${n}</button>`)
        .join('')}</div><form id="fmF" novalidate>${corpo}<button class="bt cheio grande refl">Adicionar</button></form>`;
    $('#fmF').addEventListener('submit', (e) => {
      e.preventDefault();
      this.salva();
    });
  },
  erro(id, m) {
    const e = $('#' + id + '_e');
    e.textContent = m;
    e.hidden = !m;
    const c = $('#' + id);
    c.setAttribute('aria-invalid', !!m);
    if (m) {
      c.setAttribute('aria-describedby', id + '_e');
      if (!this.pr) {
        c.focus();
        this.pr = true;
      }
    }
    return !!m;
  },
  salva() {
    this.pr = false;
    const v = (id) => $('#' + id).value.trim();
    let r = false;
    if (this.t === 'opp') {
      r = this.erro('nO_n', v('nO_n') ? '' : 'Escreva o nome da empresa');
      r = this.erro('nO_v', lerValor(v('nO_v')) > 0 ? '' : 'Coloque o valor por mês') || r;
      if (r) return;
      const o = { n: v('nO_n'), v: lerValor(v('nO_v')), ct: v('nO_ct'), c: v('nO_c'), r: v('nO_r') };
      fechaDlg($('#form'));
      let x;
      faz(`${o.n} entrou em contato`, () => {
        x = A.novaOpp(o);
        A.noticia('pipeline', `${o.n} entrou no pipeline`);
        avisaTelas();
      });
      if (atual !== 'pipeline') abre('pipeline');
      setTimeout(() => {
        const c = $(`.cart[data-k="o:${x.id}"]`);
        if (c) {
          if (innerWidth < 1100) TELAS.pipeline.leva(0);
          c.classList.add('brilha');
          setTimeout(() => c.classList.remove('brilha'), 1400);
        }
      }, 380);
    } else if (this.t === 'tarefa') {
      if (this.erro('nT_t', v('nT_t') ? '' : 'Escreva a tarefa')) return;
      const t = { t: v('nT_t'), dia: +v('nT_d'), q: v('nT_q') };
      fechaDlg($('#form'));
      faz(`Tarefa criada para ${DIA[t.dia].toLowerCase()}`, () => A.novaTarefa(t));
    } else {
      r = this.erro('nL_t', v('nL_t') ? '' : 'Escreva o que foi');
      r = this.erro('nL_v', lerValor(v('nL_v')) > 0 ? '' : 'Coloque o valor') || r;
      if (r) return;
      const t = v('nL_t'),
        q = lerValor(v('nL_v')) * this.sinal;
      fechaDlg($('#form'));
      faz(`${q > 0 ? 'Entrada' : 'Saída'} de ${rs(Math.abs(q))} lançada`, () => A.lanca(t, q));
    }
  },
};

/* ---------- simulação ao vivo: o painel se mexe sozinho ---------- */
const Vivo = {
  fila: [
    () => {
      if (cliente('luanova')?.pg !== 'atrasado') return;
      A.noticia('hon', 'Loja Lua Nova pagou R$\u00a0750 no Pix');
      A.paga('luanova');
      Painel.fluxo?.cometa(['casa'], 'receb');
      return 1;
    },
    () => {
      if (!alerta('a6')) return;
      A.noticia('doc', 'Studio Bem Estar mandou o extrato');
      A.resolve('a6');
      return 1;
    },
    () => {
      A.noticia('pipeline', 'Ateliê Nuvem chegou pelo Instagram');
      A.novaOpp({ n: 'Ateliê Nuvem', v: 390, c: 'ins', r: 'com', ct: 'Bia' });
      Painel.fluxo?.cometa(['c_ins', 'conv']);
      return 1;
    },
    () => {
      const o = opp('porto');
      if (o?.e !== 2) return;
      o.px = 'Abriu a proposta hoje cedo';
      A.noticia('zap', 'Bar do Porto abriu a proposta');
      avisaTelas();
      return 1;
    },
    () => {
      const o = opp('aurora');
      if (o?.e !== 3) return;
      A.noticia('novo', 'Bistrô Aurora assinou o contrato');
      A.fecha('aurora');
      Painel.fluxo?.cometa(['fech']);
      return 1;
    },
    () => {
      if (cliente('helena')?.pg !== 'avencer') return;
      A.noticia('hon', 'Dra. Helena Prado pagou R$\u00a0690 no Pix');
      A.paga('helena');
      Painel.fluxo?.cometa(['casa'], 'receb');
      return 1;
    },
  ],
  passo() {
    if (atual !== 'painel' || !E.vivo.on || document.hidden || dlgs().length || Avisos.aberto || performance.now() - mexeu < 2600) return;
    while (E.vivo.i < this.fila.length) if (this.fila[E.vivo.i++]()) break;
    this.botao();
  },
  botao() {
    const b = $('#bVivo');
    if (!b) return;
    const ac = E.vivo.i >= this.fila.length;
    b.hidden = ac;
    b.classList.toggle('on', E.vivo.on);
    b.innerHTML = E.vivo.on ? `${ico('pausa')}Pausar` : `${ico('toca')}Continuar`;
  },
  liga() {
    clearInterval(this.t);
    this.t = setInterval(() => this.passo(), 6200);
  },
};

/* ---------- toques ---------- */
const mandou = (ct, el) => {
  const m = el?.closest('.msg'),
    t = m && $('textarea', m);
  if (t && !reduz) {
    const r = t.getBoundingClientRect(),
      b = document.createElement('div');
    b.className = 'voa';
    b.textContent = t.value;
    b.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    (t.closest('dialog') || document.body).append(b);
    b.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translate(18px,-20px) scale(.96)', opacity: 1, offset: 0.35 },
        { transform: 'translate(120px,-190px) scale(.5)', opacity: 0 },
      ],
      { duration: 760, easing: 'cubic-bezier(.4,0,.2,1)' },
    ).onfinish = () => b.remove();
    setTimeout(() => b.remove(), 900);
  }
  Avisos.mostra(`Simulação: a mensagem iria agora para ${ct}`, { som: 'zap' });
};
const RES = {
  hon: (n) => `Honorário de ${n} recebido`,
  guia: (n) => `Guia de ${n} enviada`,
  doc: (n) => `Documento de ${n} recebido`,
  cert: (n) => `Certificado de ${n} renovado`,
  receita: (n) => `Pendência de ${n} resolvida`,
};
const ACOES = {
  /* mercado */
  mkaba(a) {
    Mercado.aba = a;
    if (atual !== 'mercado') return abre('mercado');
    TELAS.mercado.atualiza();
    scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' });
  },
  mkcat(c) {
    Mercado.cat = c;
    TELAS.mercado.atualiza();
  },
  noticia(id) {
    if (!noticia(id)) return;
    Mercado.sel = id;
    Mercado.aba = 'noticias';
    if (atual !== 'mercado') return abre('mercado');
    TELAS.mercado.atualiza();
    const y = $('.mnc').getBoundingClientRect().top;
    if (y < 0) scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' });
  },
  avisarN: (id) => Ficha.aviso(id),
  recebe(id, b) {
    const f = Ficha.fora,
      sai = !f.has(id);
    sai ? f.add(id) : f.delete(id);
    b.setAttribute('aria-pressed', !sai);
    Ficha.contaAviso();
  },
  mandaN(id, b) {
    const n = afetados(noticia(id)).length - Ficha.fora.size;
    if (!n) return;
    mandou(n === 1 ? '1 cliente' : n + ' clientes', b);
    setTimeout(
      () => {
        fechaDlg($('#ficha'));
        E.avisados[id] = n;
        avisaTelas('mercado');
      },
      reduz ? 0 : 420,
    );
  },
  tarefaN(id) {
    const n = noticia(id);
    faz('Tarefa criada para hoje', () => A.novaTarefa({ t: n.acao, tela: 'mercado' }));
  },
  tirac(id) {
    const x = E.conc.find((c) => c.id === id);
    if (x)
      faz(`${x.n} saiu da comparação`, () => {
        E.conc = E.conc.filter((c) => c !== x);
        avisaTelas('mercado');
      });
  },
  sair: () => Acesso.sai(),
  vai: abre,
  cliente: (id) => Ficha.cliente(id),
  opp: (id) => Ficha.opp(id),
  fecha: () => fechaDlg(),
  menu() {
    abreDlg($('#gaveta'));
    pilulas(true);
    pintaTema(document.documentElement.dataset.tema);
  },
  busca: () => Busca.abre(),
  novo: (t) => (t && $('#form').open ? ((Novo.t = t), Novo.pinta(), $('#form input').focus()) : Novo.abre(t)),
  sinal(v) {
    Novo.sinal = +v;
    $$('#sgL button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.a.split(':')[1] === Novo.sinal));
  },
  tema: (t, b, e) => mudaTema(t, e),
  recolhe() {
    const f = document.body.classList.toggle('fino');
    guarda('js-menu', f ? 'fino' : 'largo');
    $('#bRec').setAttribute('aria-expanded', !f);
    setTimeout(() => pilulas(), 20);
    setTimeout(() => pilulas(), 320);
  },
  periodo(p) {
    E.per = p;
    filtros();
    TELAS.painel.atualiza();
  },
  ramo(r) {
    E.ramo = E.ramo === r || !r ? null : r;
    filtros();
    TELAS[atual].atualiza();
  },
  vivo() {
    E.vivo.on = !E.vivo.on;
    Vivo.botao();
  },
  luz(c) {
    FC.luz = c;
    FC.txt = '';
    if (atual !== 'clientes') abre('clientes');
    else TELAS.clientes.atualiza();
  },
  limpar() {
    FC.luz = 'todos';
    FC.txt = '';
    $('#clB').value = '';
    TELAS.clientes.atualiza();
    $('#clB').focus();
  },
  avanca(id) {
    const o = opp(id);
    if (!o) return;
    const f = $('#ficha').open;
    moverOpp(id, o.e + 1);
    if (f && atual === 'pipeline' && o.e === 4) fechaDlg($('#ficha'));
  },
  irpara(v) {
    const [id, e] = v.split(',');
    moverOpp(id, +e);
    if (+e === 4) fechaDlg($('#ficha'));
  },
  perde(id) {
    const n = opp(id).n;
    fechaDlg($('#ficha'));
    faz(`${n} saiu do pipeline`, () => A.perde(id));
  },
  docs(id) {
    opp(id).docs = true;
    const f = $('#ficha .fls');
    f.classList.add('pronto');
    const b = $('#ficha [data-a^="docs"]');
    b.disabled = true;
    b.innerHTML = `${ico('ok')}Documentos prontos`;
  },
  etapa: (i) => TELAS.pipeline.leva(+i),
  alfiltro(t) {
    FA.tipo = FA.tipo === t ? 'todos' : t;
    TELAS.alertas.atualiza();
  },
  alerta(id) {
    const ant = FA.aberto;
    FA.aberto = ant === id ? null : id;
    const c = $('#alL');
    if (ant && ant !== id) {
      const e = $(`[data-k="a:${ant}"]`, c);
      if (e) e.outerHTML = cartaoAl(alerta(ant));
    }
    const e = $(`[data-k="a:${id}"]`, c);
    if (FA.aberto) {
      e.outerHTML = cartaoAl(alerta(id));
      const n = $(`[data-k="a:${id}"]`, c),
        a = $('.al-c', n);
      $('.al-h', n).focus({ preventScroll: true });
      if (!reduz) {
        const h = a.offsetHeight;
        a.animate(
          [
            { height: '0px', opacity: 0 },
            { height: h + 'px', opacity: 1 },
          ],
          { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
        a.style.overflow = 'hidden';
        setTimeout(() => (a.style.overflow = ''), 310);
      }
    } else {
      const a = $('.al-c', e);
      $('.al-h', e).setAttribute('aria-expanded', 'false');
      e.classList.remove('ab');
      const fim = () => {
        if (e.isConnected && FA.aberto !== id) {
          $('div', a).innerHTML = '';
          a.style.cssText = '';
        }
      };
      if (reduz) fim();
      else {
        a.style.overflow = 'hidden';
        a.animate(
          [
            { height: a.offsetHeight + 'px', opacity: 1 },
            { height: '0px', opacity: 0 },
          ],
          { duration: 240, easing: 'ease-in-out', fill: 'forwards' },
        ).onfinish = (x) => {
          x.target.cancel();
          fim();
        };
      }
    }
  },
  async resolver(id, b) {
    const a = alerta(id);
    if (!a || a.indo) return;
    const n = cliente(a.cli).n,
      card = b.closest('.al');
    a.indo = true;
    if (card) await some(card, 240);
    delete a.indo;
    if (FA.aberto === id) FA.aberto = null;
    faz(RES[a.tipo](n), () => A.resolve(id));
  },
  enviar(id, b) {
    const a = alerta(id);
    if (!a) return;
    mandou(cliente(a.cli).ct, b);
    setTimeout(() => A.avisa(id), reduz ? 0 : 380);
  },
  enviarok: (id, b) => mandou(cliente(id).ct, b),
  qualmsg(id) {
    Ficha.m = id;
    Ficha.pinta();
  },
  async copiar(id, b) {
    const t = $('#' + id);
    try {
      await navigator.clipboard.writeText(t.value);
      Avisos.mostra('Mensagem copiada');
    } catch {
      t.focus();
      t.select();
      Avisos.mostra('Texto selecionado, agora é só copiar');
    }
  },
  tarefa(id, b) {
    const t = E.tarefas.find((x) => x.id === id);
    if (!t) return;
    const ok = !t.ok;
    b.setAttribute('aria-checked', ok);
    b.closest('.tf').classList.toggle('ok', ok);
    setTimeout(
      () =>
        ok
          ? faz(t.al && alerta(t.al) ? `Feita. ${RES[alerta(t.al).tipo](cliente(alerta(t.al).cli).n)}` : 'Tarefa feita', () =>
              A.tarefa(id, true),
            )
          : A.tarefa(id, false),
      reduz ? 0 : 360,
    );
  },
  lote: emLote,
  entrega(v) {
    const [ob, id] = v.split(','),
      x = entregas(ob).find((e) => e.c.id === id);
    if (x.st === 'espera') {
      const a = alertasDe(id).find((a) => a.trava.includes(ob));
      return Avisos.mostra(`${x.c.n}: ${a.t.toLowerCase()}`, { som: 'doc', rotulo: 'Abrir cliente', acao: () => Ficha.cliente(id) });
    }
    A.entrega(ob, id, x.st !== 'feita');
  },
  marca(id) {
    A.marca(id, !E.notas.find((n) => n.id === id).m);
  },
  confirmar: () => confirmaNotas(E.notas.filter((n) => n.st === 'pronta' && n.m).map((n) => n.id)),
  emitir: (id) => confirmaNotas([id]),
  cobrar(id) {
    const a = alertasDe(id).find((a) => a.tipo === 'hon');
    Ficha.cliente(id);
    if (a) {
      Ficha.m = a.id;
      Ficha.pinta();
    }
  },
  recebi: (id) => faz(`${cliente(id).n} pagou ${rs(cliente(id).h)}`, () => A.paga(id)),
};
document.addEventListener('click', (e) => {
  const s = e.target.closest('form button:not([type=button])');
  if (s) {
    /* o clique e o Enter passam por aqui, mesmo onde o navegador não deixa enviar formulário */ e.preventDefault();
    if (!s.disabled) s.form.dispatchEvent(new Event('submit', { cancelable: true }));
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const i = b.dataset.a.indexOf(':'),
    n = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i),
    v = i < 0 ? '' : b.dataset.a.slice(i + 1);
  if (b.tagName === 'A') e.preventDefault();
  const f = ACOES[n];
  if (!f) return;
  if (b.closest('#busca')) fechaDlg($('#busca'));
  f(v, b, e);
});
document.addEventListener('input', (e) => {
  const m = e.target.dataset?.msg;
  if (m && alerta(m)) alerta(m).msg = e.target.value;
});
addEventListener('keydown', (e) => {
  mexeu = performance.now();
  if (document.body.classList.contains('fora')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    $('#busca').open ? fechaDlg($('#busca')) : Busca.abre();
  } else if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && !dlgs().length) {
    e.preventDefault();
    Busca.abre();
  }
});
$('#bsI').addEventListener('input', (e) => Busca.vai(e.target.value));
$('#bsI').addEventListener('keydown', (e) => Busca.tecla(e));
addEventListener('hashchange', () => {
  const n = location.hash.slice(1);
  if (atual && TELAS[n] && n !== atual) abre(n);
});
let rz = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(rz);
  rz = requestAnimationFrame(() => {
    pintaTema(document.documentElement.dataset.tema);
    if (!atual) return;
    pilulas(true);
    filtros();
    if (atual === 'mercado') TELAS.mercado.atualiza();
    if (atual === 'painel' && Mercado.n !== (innerWidth < 720 ? 1 : innerWidth < 1280 ? 2 : 3)) Mercado.faixa();
  });
});

/* o sistema só abre depois da página de acesso */
let montado = false,
  telaIni = '';
function entra() {
  if (!montado) {
    montado = true;
    montaMenu();
    if (guarda('js-menu') === 'fino') document.body.classList.add('fino');
    ouvintes.add((oq) => {
      if (!atual) return;
      selos();
      TELAS[atual].atualiza(oq);
      Ficha.renova();
    });
    Vivo.liga();
  }
  selos();
  const h = location.hash.slice(1);
  abre(TELAS[telaIni] ? telaIni : TELAS[h] ? h : 'painel');
  telaIni = '';
  document.fonts?.ready.then(() => {
    if (!atual) return;
    pilulas(true);
    filtros();
    pintaTema(document.documentElement.dataset.tema);
    Painel.fluxo?.tema();
  });
}
function comeca(d) {
  if (d?.E?.v === 1) {
    E = d.E;
    E.avisados ??= {};
    E.conc ??= [];
  }
  telaIni = d?.tela || '';
  pintaTema(document.documentElement.dataset.tema || 'claro');
  Acesso.monta(entra);
  if (d?.dentro) {
    document.body.classList.remove('fora');
    entra();
  } else Acesso.inicia();
  document.body.classList.add('no-ar');
}
window.claude?.hot?.snapshot?.(() => ({ E, tela: atual, dentro: !!atual }));
window.claude?.hot?.ready ? window.claude.hot.ready(comeca) : comeca(window.claude?.hot?.data ?? {});
