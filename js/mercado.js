'use strict';
/* central de notícias. As notícias e os preços são de verdade, com link para a fonte; os clientes que elas acendem são de exemplo */
let NOTICIAS = window.JS_NOTICIAS || { atualizado: '', itens: [] },
  CONCORRENTES = window.JS_CONCORRENTES || { conferido: '', itens: [] };
const CATS = { todas: 'Tudo', impostos: 'Impostos', folha: 'Folha', mei: 'MEI', jundiai: 'Jundiaí', concorrentes: 'Concorrentes' };
const QUEM = {
  sim: (c) => c.g === 'sim',
  mei: (c) => c.g === 'mei',
  pre: (c) => c.g === 'pre',
  func: (c) => c.f > 0,
  servsim: (c) => c.g === 'sim' && (c.r === 'ser' || c.r === 'sau'),
  entrou: (c) => c.g === 'sim' && c.e === JAN,
};
const MESN = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const diaDe = (s, curto) => {
  const [, m, d] = String(s || '')
    .slice(0, 10)
    .split('-')
    .map(Number);
  return m && d ? (curto ? `${d} ${MESN[m - 1].slice(0, 3)}` : `${d === 1 ? '1º' : d} de ${MESN[m - 1]}`) : '';
};
const dataReal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
/* some da lista o que perdeu a validade; o resto fica por data */
const noticias = () => {
  const h = dataReal();
  return NOTICIAS.itens.filter((n) => !n.ate || n.ate >= h).sort((a, b) => String(b.dt).localeCompare(String(a.dt)));
};
const noticia = (id) => NOTICIAS.itens.find((n) => n.id === id);
const afetados = (n) => E.clientes.filter((c) => (n.quem || []).some((k) => QUEM[k]?.(c)));
const linkOk = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
/* manchetes: as destacadas à mão, alternadas com as que chegaram sozinhas */
const manchetes = () => {
  const l = noticias(),
    a = l.filter((n) => n.fixo).sort((x, y) => (x.destaque || 99) - (y.destaque || 99)),
    b = l.filter((n) => !n.fixo),
    o = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) o.push(a[i], b[i]);
  return o.filter(Boolean).slice(0, 9);
};
const interessa = (n) => {
  const q = afetados(n).length;
  return q
    ? `<span class="lg">Interessa a </span>${q === 1 ? '1 cliente' : q + ' clientes'}`
    : n.cat === 'concorrentes'
      ? 'Concorrente'
      : n.comercial
        ? '<span class="lg">Bom para o c</span><span class="ct">C</span>omercial'
        : 'Para saber';
};

const Mercado = {
  aba: 'noticias',
  sel: null,
  cat: 'todas',
  giro: 0,
  /* faixa do painel: quando a linha da primeira termina, entra a próxima */
  liga() {
    const u = $('#fxL');
    if (!u) return;
    u.addEventListener('animationend', (e) => {
      if (e.animationName === 'vez') {
        this.giro++;
        this.faixa();
      }
    });
    this.faixa();
  },
  faixa() {
    const u = $('#fxL'),
      l = manchetes(),
      n = Math.min(l.length, innerWidth < 720 ? 1 : innerWidth < 1280 ? 2 : 3);
    if (!u) return;
    this.n = n;
    u.style.setProperty('--n', n || 1);
    troca(
      u,
      Array.from({ length: n }, (_, i) => l[(this.giro + i) % l.length])
        .map(
          (x, i) =>
            `<li data-k="fx:${esc(x.id)}"><button type="button" class="refl" data-a="noticia:${esc(x.id)}" data-f="fx:${esc(x.id)}">${i === 0 && l.length > n && !reduz ? '<i class="vez"></i>' : ''}<span class="mc"><b>${CATS[x.cat] || 'Mercado'}</b> ${diaDe(x.dt, 1)}</span><strong>${esc(x.t)}</strong><em>${interessa(x)}</em></button></li>`,
        )
        .join(''),
    );
  },
};

TELAS.mercado = {
  nome: 'Mercado',
  icone: 'mercado',
  marca: ['Notícias reais, clientes de exemplo', 'Notícias reais'],
  titulo: () => 'Mercado',
  sub: () => (NOTICIAS.atualizado ? `${cel() ? 'Até' : 'Conferido em'} ${diaDe(NOTICIAS.atualizado, cel())}` : 'O que mudou lá fora'),
  monta(r) {
    r.innerHTML = `<div class="seg mk-ab" role="group" aria-label="O que ver"><i class="pil"></i><button type="button" data-a="mkaba:noticias">Notícias</button><button type="button" data-a="mkaba:concorrentes">Concorrentes</button></div><div id="mkC"></div>`;
    this.feita = null;
    this.atualiza();
  },
  pilula() {
    for (const b of $$('.mk-ab button')) {
      const on = b.dataset.a === 'mkaba:' + Mercado.aba;
      b.setAttribute('aria-pressed', on);
      if (on && b.offsetWidth) {
        const p = $('.mk-ab .pil');
        p.style.width = b.offsetWidth + 'px';
        p.style.transform = `translateX(${b.offsetLeft}px)`;
      }
    }
  },
  atualiza() {
    $('#subt').textContent = this.sub();
    this.pilula();
    const nova = this.feita !== Mercado.aba,
      c = $('#mkC');
    if (nova) {
      this.feita = Mercado.aba;
      c.innerHTML = Mercado.aba === 'noticias' ? this.baseN() : this.baseC();
      if (Mercado.aba === 'concorrentes') this.ligaC();
    }
    Mercado.aba === 'noticias' ? this.noticias() : this.precos(nova);
  },

  /* notícias: a manchete e, ao lado, quem da carteira ela acende */
  baseN: () =>
    `<section class="mnc"><div class="mnc-t" id="mnT"></div><aside class="mnc-q" id="mnQ"></aside></section><div class="chips" id="mkF" role="group" aria-label="Assunto"></div><ul class="mls" id="mkL"></ul><p class="nota-g">Título e resumo escritos aqui. O texto completo fica no site de cada fonte.</p>`,
  noticias() {
    const todas = noticias();
    if (!todas.some((n) => n.id === Mercado.sel)) Mercado.sel = manchetes()[0]?.id;
    const n = noticia(Mercado.sel),
      T = $('#mnT');
    if (!n) return (T.innerHTML = '<h2>Nenhuma notícia por enquanto</h2>');
    const af = afetados(n),
      av = E.avisados[n.id],
      u = linkOk(n.url),
      h = `<p class="mc"><b>${CATS[n.cat] || 'Mercado'}</b> ${diaDe(n.dt)}</p><h2>${esc(n.t)}</h2>${n.r || !n.fixo ? `<p class="mnc-r">${esc(n.r || 'Notícia trazida pela busca automática. Abra para ler o texto completo.')}</p>` : ''}${n.acao ? `<div class="faz"><b>O que fazer</b><p>${esc(n.acao)}</p></div>` : ''}<div class="acs">${af.length && n.msg ? `<button type="button" class="bt cheio refl" data-a="avisarN:${esc(n.id)}" data-f="avisarN">${ico('zap')}Avisar ${af.length === 1 ? 'o cliente' : `os ${af.length} clientes`}</button>` : n.comercial ? `<button type="button" class="bt cheio refl" data-a="novo:opp">${ico('mais')}Nova oportunidade</button>` : ''}${n.acao ? `<button type="button" class="bt refl" data-a="tarefaN:${esc(n.id)}" data-f="tarefaN">Criar tarefa</button>` : ''}${u ? `<a class="bt refl" href="${esc(u)}" target="_blank" rel="noopener">Ler ${n.fonte ? 'em ' + esc(n.fonte) : 'a notícia'}${ico('fora')}</a>` : ''}</div>${av ? `<p class="tag">${ico('ok')}${av === 1 ? '1 cliente avisado' : av + ' clientes avisados'}</p>` : ''}`;
    if (T._h !== h) {
      const foco = T.contains(document.activeElement) ? document.activeElement.dataset.f : null,
        outra = T._id && T._id !== n.id;
      T._h = h;
      T._id = n.id;
      T.innerHTML = h;
      if (foco) $(`[data-f="${foco}"]`, T)?.focus({ preventScroll: true });
      if (outra && !reduz)
        T.animate(
          [
            { opacity: 0, transform: 'translateX(18px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
    }
    this.quem(n, af);
    const q = { todas: todas.length };
    todas.forEach((x) => (q[x.cat] = (q[x.cat] || 0) + 1));
    if (!q[Mercado.cat]) Mercado.cat = 'todas';
    const foco = $('#mkF').contains(document.activeElement) ? document.activeElement.dataset.f : null;
    $('#mkF').innerHTML = Object.entries(CATS)
      .filter(([k]) => q[k])
      .map(
        ([k, x]) =>
          `<button type="button" class="refl" data-a="mkcat:${k}" data-f="mkcat:${k}" aria-pressed="${Mercado.cat === k}">${x} <b>${q[k]}</b></button>`,
      )
      .join('');
    if (foco) $(`#mkF [data-f="${foco}"]`)?.focus({ preventScroll: true });
    troca(
      $('#mkL'),
      todas
        .filter((x) => Mercado.cat === 'todas' || x.cat === Mercado.cat)
        .map(
          (x) =>
            `<li data-k="nt:${esc(x.id)}"><button type="button" class="refl" data-a="noticia:${esc(x.id)}" data-f="nt:${esc(x.id)}"${x.id === n.id ? ' aria-current="true"' : ''}><time>${diaDe(x.dt, 1)}</time><span><b>${esc(x.t)}</b><em>${esc(x.fonte || '')}</em></span><i>${interessa(x)}</i></button></li>`,
        )
        .join(''),
    );
  },
  quem(n, af) {
    const Q = $('#mnQ'),
      c = n.conc && CONCORRENTES.itens.find((x) => x.id === n.conc);
    if (af.length) {
      if ($$('.m28 i', Q).length !== E.clientes.length)
        Q.innerHTML = `<h3></h3><div class="m28">${E.clientes.map(() => '<i></i>').join('')}</div><p></p>`;
      const s = new Set(af.map((x) => x.id));
      let k = 0;
      $$('.m28 i', Q).forEach((e, i) => {
        const x = E.clientes[i],
          on = s.has(x.id);
        e.style.transitionDelay = on && !reduz ? `${Math.min(k++ * 22, 520)}ms` : '0ms';
        e.dataset.d = `${x.n}|${on ? `${REGIMES[x.g]}${x.f ? `, ${pl(x.f, 'funcionário', 'funcionários')}` : ''}` : 'Não muda nada'}`;
        if (on !== e.classList.contains('on')) requestAnimationFrame(() => e.classList.toggle('on', on));
      });
      $('h3', Q).innerHTML = `Interessa a <b>${af.length}</b> de ${E.clientes.length} clientes`;
      const v = af.slice(0, 3).map((x) => x.n);
      $('p', Q).textContent = af.length > 3 ? `${v.join(', ')} e mais ${af.length - 3}` : lista(v);
    } else if (c)
      Q.innerHTML = `<h3>${esc(c.n)}</h3><p class="cz"><b>${rs(c.de)}</b> a <b>${rs(c.ate)}</b> por mês</p><p>${esc(c.ponto)}</p><button type="button" class="bt refl" data-a="mkaba:concorrentes">Comparar com a JS</button>`;
    else
      Q.innerHTML = `<h3>${n.comercial ? 'Serve para o comercial' : 'Nenhum cliente afetado'}</h3><p>${n.comercial ? 'Empresa que chega ou cresce na cidade puxa fornecedor junto, e fornecedor precisa de contador.' : 'Fica aqui só para você acompanhar.'}</p>`;
  },

  /* concorrentes: a faixa de preço de cada um na mesma régua dos honorários da carteira */
  baseC: () =>
    `<section class="rgc"><div class="cab"><h2>Mensalidade de cada um</h2></div><div class="faixas" id="mkR"><div class="eixo" id="mkX" aria-hidden="true"></div><div id="mkP"></div></div><div class="faz" id="mkI"></div></section><section><h2 class="gt">O que responder ao cliente que compara</h2><div class="crs" id="mkK"></div><p class="nota-g" id="mkD"></p></section><section class="mais-c"><h2 class="gt">Acompanhar outro escritório</h2><form id="mkN" novalidate><div class="cp"><label for="mcN">Nome</label><input id="mcN" maxlength="40" autocomplete="off"></div><div class="cp"><label for="mcD">A partir de</label><input id="mcD" inputmode="decimal" autocomplete="off" placeholder="R$ 300"></div><div class="cp"><label for="mcA">Até</label><input id="mcA" inputmode="decimal" autocomplete="off" placeholder="R$ 900"></div><button class="bt cheio refl">Acompanhar</button><p class="er" id="mcE" role="alert" hidden></p></form></section>`,
  ligaC() {
    $('#mkN').addEventListener('submit', (e) => {
      e.preventDefault();
      const n = $('#mcN').value.trim(),
        a = lerValor($('#mcD').value),
        b = Math.max(a, lerValor($('#mcA').value)),
        er = $('#mcE');
      er.textContent = !n ? 'Escreva o nome do escritório' : a ? '' : 'Coloque o menor preço por mês';
      er.hidden = !!(n && a);
      if (!n || !a) return $(n ? '#mcD' : '#mcN').focus();
      e.target.reset();
      faz(`${n} entrou na comparação`, () => {
        E.conc.push({ id: novoId('k'), n, de: a, ate: b, meu: true });
        avisaTelas('mercado');
      });
    });
  },
  precos(nova) {
    const js = E.clientes.filter((c) => c.g !== 'mei'),
      l = [...CONCORRENTES.itens, ...E.conc],
      topo = Math.max(...js.map((c) => c.h), ...l.map((x) => x.ate)),
      passo = [250, 500, 1000, 2000, 5000, 1e4].find((s) => topo / s <= (cel() ? 4 : 6)) || 2e4,
      mx = topo * 1.04,
      p = (v) => +((v / mx) * 100).toFixed(2),
      md = soma(js, (c) => c.h) / js.length,
      caro = CONCORRENTES.itens.reduce((a, x) => (x.ate > a.ate ? x : a)),
      ac = js.filter((c) => c.h > caro.ate).length;
    $('#mkX').innerHTML = Array.from(
      { length: Math.floor(topo / passo) + 1 },
      (_, i) => `<i style="left:${p(i * passo)}%"><span>${i ? num(i * passo) : 'R$' + NB + '0'}</span></i>`,
    ).join('');
    const pista = [];
    const bolas = [...js]
      .sort((a, b) => a.h - b.h)
      .map((c) => {
        const x = p(c.h);
        let k = pista.findIndex((u) => x - u > (cel() ? 4.6 : 1.9));
        if (k < 0) {
          k = pista.length;
          pista.push(0);
        }
        pista[k] = x;
        return `<u style="left:${x}%;--k:${k}" data-d="${esc(c.n)}|${rs(c.h)} por mês"></u>`;
      });
    troca(
      $('#mkP'),
      l
        .map((x) => {
          const fim = p(x.ate),
            dir = fim > 62;
          return `<div class="fxp" data-k="fp:${esc(x.id)}"><span class="fn">${esc(x.n)}${x.meu ? `<button type="button" class="tira-c" data-a="tirac:${esc(x.id)}" aria-label="Tirar ${esc(x.n)}">${ico('fechar')}</button>` : ''}</span><span class="ft"><i style="left:${p(x.de)}%;width:${Math.max(0.9, fim - p(x.de))}%"></i><b style="${dir ? `right:${100 - p(x.de)}%` : `left:${Math.max(fim, p(x.de) + 0.9)}%`}">${x.ate > x.de ? `${rs(x.de)} a ${rs(x.ate)}` : rs(x.de)}</b></span></div>`;
        })
        .join('') +
        `<div class="fxp js" data-k="fp:js" style="--p:${pista.length}"><span class="fn">JS, no exemplo</span><span class="ft">${bolas.join('')}<em style="left:${p(md)}%">média ${rs(Math.round(md))}</em></span></div>`,
    );
    if (nova && !reduz)
      $$('#mkP .fxp:not(.js) .ft i').forEach((e, i) =>
        e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], {
          duration: 620,
          delay: i * 90,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'backwards',
        }),
      );
    $('#mkI').innerHTML =
      `<b>O que isso diz</b><p>${ac} dos ${js.length} clientes, sem contar os MEI, pagam mais que ${rs(caro.ate)}, o plano mais caro da ${esc(caro.n)}. Nessa faixa a conversa não é preço, é atendimento.</p>`;
    if (!$('#mkK').children.length)
      $('#mkK').innerHTML = CONCORRENTES.itens
        .map(
          (x) =>
            `<article><h3>${esc(x.n)}</h3><p>${esc(x.planos)}</p><p>${esc(x.ponto)}</p>${((n) => (n ? `<button type="button" class="nov refl" data-a="noticia:${esc(n.id)}"><time>${diaDe(n.dt, 1)}</time>${esc(n.t)}</button>` : ''))(noticias().find((n) => n.conc === x.id))}<div class="faz"><b>Pergunte ao cliente</b><p>${esc(x.pergunta)}</p></div>${linkOk(x.url) ? `<a class="lk" href="${esc(linkOk(x.url))}" target="_blank" rel="noopener">Ver no site${ico('fora')}</a>` : ''}</article>`,
        )
        .join('');
    $('#mkD').textContent = `Preços por mês, dos sites de cada um, conferidos em ${diaDe(CONCORRENTES.conferido)}.`;
  },
};
