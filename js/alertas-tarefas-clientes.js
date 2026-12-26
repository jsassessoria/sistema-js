'use strict';
/* telas: alertas, tarefas e clientes */
const FA = { tipo: 'todos', aberto: null },
  FC = { luz: 'todos', txt: '' };
const acheAl = () => E.alertas.filter((a) => FA.tipo === 'todos' || a.tipo === FA.tipo).sort((a, b) => peso(a) - peso(b));
/* mensagem pronta, que ela pode mudar antes de enviar */
const mensagem = (a) => {
  const c = cliente(a.cli);
  return `<div class="msg"><label for="m_${a.id}">Mensagem para ${esc(c.ct)}</label><textarea id="m_${a.id}" rows="3" data-msg="${a.id}">${esc(a.msg)}</textarea><div class="acs"><button type="button" class="bt cheio refl" data-a="enviar:${a.id}">${ico('zap')}Enviar no WhatsApp</button><button type="button" class="bt refl" data-a="copiar:m_${a.id}">Copiar</button></div></div>`;
};
const ROT_RES = {
  hon: 'Recebi o honorário',
  guia: 'Já enviei a guia',
  doc: 'Documento recebido',
  cert: 'Certificado renovado',
  receita: 'Pendência resolvida',
};
const cartaoAl = (a) => {
  const c = cliente(a.cli),
    ab = FA.aberto === a.id;
  return `<article class="al ${a.g}${ab ? ' ab' : ''}" data-k="a:${a.id}"><h3><button type="button" class="al-h refl" data-a="alerta:${a.id}" data-f="a:${a.id}" aria-expanded="${ab}">${sinal(a.g, 24)}<span class="tx"><b>${esc(c.n)}</b><em>${esc(a.t)}</em></span>${a.av ? `<i class="tag">${ico('ok')}Avisado</i>` : ''}<i class="tp">${TIPOS[a.tipo][0]}</i>${ico('baixo', 'gira')}</button></h3><div class="al-c"><div>${ab ? `<p>${esc(a.s)}</p>${mensagem(a)}<div class="acs fim"><button type="button" class="bt refl" data-a="resolver:${a.id}">${ico('ok')}${ROT_RES[a.tipo]}</button><button type="button" class="bt refl" data-a="cliente:${a.cli}">Abrir cliente</button></div>` : ''}</div></div></article>`;
};
TELAS.alertas = {
  nome: 'Alertas',
  icone: 'alertas',
  titulo: () => 'Alertas',
  sub: () => (cel() ? 'Conferido às 6h12' : 'Receita conferida hoje, às 6h12'),
  monta(r) {
    if (!FA.viu) {
      FA.viu = true;
      if (!cel()) FA.aberto = acheAl()[0]?.id || null;
    }
    r.innerHTML = `<div class="duas inv"><div id="alL" class="lista-al"></div><aside class="ao-lado"><h2>Por assunto</h2><div class="ram" id="alF"></div></aside></div>`;
    this.atualiza();
  },
  atualiza() {
    const t = E.alertas.length,
      f = [['todos', 'Todos', t], ...Object.entries(TIPOS).map(([k, [n]]) => [k, n, E.alertas.filter((a) => a.tipo === k).length])];
    if (!$('#alF').children.length)
      $('#alF').innerHTML = f
        .map(
          ([k, n]) =>
            `<button type="button" class="refl" data-a="alfiltro:${k}" id="af${k}"><span class="pn">${n}</span><span class="pq" id="aq${k}"></span>${barra('ab' + k)}</button>`,
        )
        .join('');
    for (const [k, , q] of f) {
      $('#aq' + k).textContent = q;
      larg('ab' + k, t ? q / t : 0);
      $('#af' + k).setAttribute('aria-pressed', FA.tipo === k);
      $('#af' + k).classList.toggle('fora', FA.tipo !== 'todos' && FA.tipo !== k);
    }
    const l = acheAl(),
      g = [
        ['r', 'Resolver primeiro'],
        ['a', 'Falta alguma coisa'],
      ]
        .map(([c, n]) => [c, n, l.filter((a) => a.g === c)])
        .filter((x) => x[2].length);
    troca(
      $('#alL'),
      g.length
        ? g.map(([c, n, x]) => `<h2 class="gt" data-k="g:${c}">${n} <span>${x.length}</span></h2>${x.map(cartaoAl).join('')}`).join('')
        : `<div class="calmo"><i>${ico('ok')}</i><h2>${t ? 'Nada neste assunto' : 'Tudo resolvido'}</h2><p>${t ? 'Escolha outro assunto ao lado para ver o resto.' : 'Quando algo pedir atenção, aparece aqui.'}</p>${t ? `<button type="button" class="bt refl" data-a="alfiltro:todos">Ver todos</button>` : ''}</div>`,
    );
  },
};

/* ---------- tarefas ---------- */
const DIA = {
  11: 'Hoje',
  12: 'Amanhã',
  13: 'Quarta, 13',
  14: 'Quinta, 14',
  15: 'Sexta, 15',
  18: 'Segunda, 18',
  19: 'Terça, 19',
  20: 'Quarta, 20',
  21: 'Quinta, 21',
  22: 'Sexta, 22',
};
const linhaT = (t) => {
  const onde = t.tela
    ? `vai:${t.tela}`
    : t.opp && opp(t.opp)
      ? opp(t.opp).e < 4
        ? `opp:${t.opp}`
        : `cliente:c_${t.opp}`
      : t.cli
        ? `cliente:${t.cli}`
        : '';
  return `<li class="tf${t.ok ? ' ok' : ''}" data-k="t:${t.id}"><button type="button" class="ck" role="checkbox" aria-checked="${!!t.ok}" data-a="tarefa:${t.id}" data-f="t:${t.id}" aria-label="${esc(t.t)}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="7"/><path d="M7 12.6l3.4 3.2 6.8-7.4" pathLength="1"/></svg></button><span class="tt">${esc(t.t)}${t.rep ? `<em>Todo mês</em>` : ''}</span><span class="qm">${esc(t.q)}</span>${onde ? `<button type="button" class="ir" data-a="${onde}" aria-label="Abrir ${esc(t.t)}">${ico('abre')}</button>` : '<i class="ir"></i>'}</li>`;
};
TELAS.tarefas = {
  nome: 'Tarefas',
  icone: 'tarefas',
  titulo: () => 'Tarefas',
  sub: () => {
    const n = E.tarefas.filter((t) => t.dia === HOJE && !t.ok).length;
    return n ? `${n === 1 ? 'Falta 1' : `Faltam ${n}`} ${cel() ? 'hoje' : 'para hoje'}` : 'O dia está feito';
  },
  monta(r) {
    r.innerHTML = `<div class="duas"><div><form class="rapida" id="tfN"><label for="tfT" class="so-leitor">Nova tarefa para hoje</label>${ico('mais')}<input id="tfT" name="t" autocomplete="off" maxlength="120" placeholder="${cel() ? 'Nova tarefa' : 'Escreva uma tarefa e aperte Enter'}"><button class="bt cheio refl">Adicionar</button></form><div id="tfL"></div></div><aside class="ao-lado"><h2>Hoje</h2><div class="aro">${anel('tfA', 148)}<p><b id="tfQ">0</b><span id="tfD"></span></p></div><h2>Quem faz</h2><div class="ram" id="tfP"></div></aside></div>`;
    $('#tfN').addEventListener('submit', (e) => {
      e.preventDefault();
      const i = $('#tfT'),
        t = i.value.trim();
      if (!t) return i.focus();
      A.novaTarefa({ t });
      i.value = '';
      i.focus();
    });
    this.atualiza();
  },
  atualiza() {
    const h = E.tarefas.filter((t) => t.dia === HOJE),
      f = h.filter((t) => t.ok).length;
    conta($('#tfQ'), f, num, 500);
    $('#tfD').textContent = `de ${h.length} feitas`;
    anda('tfA', h.length ? f / h.length : 1);
    $('#subt').textContent = this.sub();
    const q = ['Jessica', 'Auxiliar'].map((n) => [n, h.filter((t) => t.q === n && !t.ok).length]),
      mx = Math.max(1, ...q.map((x) => x[1]));
    if (!$('#tfP').children.length)
      $('#tfP').innerHTML = q
        .map(([n]) => `<div class="lq"><span class="pn">${n}</span><span class="pq" id="tq${n}"></span>${barra('tb' + n)}</div>`)
        .join('');
    for (const [n, v] of q) {
      $('#tq' + n).textContent = v ? pl(v, 'tarefa', 'tarefas') : 'Livre';
      larg('tb' + n, v / mx);
    }
    const dias = [...new Set(E.tarefas.filter((t) => !t.ok).map((t) => t.dia))].sort((a, b) => a - b);
    let s = dias
      .map(
        (d) =>
          `<section class="dia" data-k="d:${d}"><h2 class="gt">${DIA[d] || d + ' de janeiro'}</h2><ul>${E.tarefas
            .filter((t) => t.dia === d && !t.ok)
            .map(linhaT)
            .join('')}</ul></section>`,
      )
      .join('');
    const ft = E.tarefas.filter((t) => t.ok);
    if (ft.length) s += `<section class="dia" data-k="d:ok"><h2 class="gt">Feitas</h2><ul>${ft.map(linhaT).join('')}</ul></section>`;
    troca($('#tfL'), s);
  },
};

/* ---------- clientes ---------- */
const limpo = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const mini = (c) =>
  OBR.map((o) => [o, entregas(o.id).find((x) => x.c.id === c.id)])
    .filter((x) => x[1])
    .map(
      ([o, x]) =>
        `<i class="me ${x.st}" data-d="${o.n}|${{ feita: 'Feito', pronta: o.verbo === 'Fechar' ? 'Falta fechar' : 'Falta enviar', espera: 'Esperando documento' }[x.st]}"></i>`,
    )
    .join('');
TELAS.clientes = {
  nome: 'Clientes',
  icone: 'clientes',
  titulo: () => 'Clientes',
  sub: () => `${E.clientes.length} na carteira${cel() ? '' : `, ${rs(soma(E.clientes, (c) => c.h))} por mês`}`,
  monta(r) {
    r.innerHTML = `<div class="cab-c"><div class="luzes" id="clL" role="group" aria-label="Filtrar por situação"></div><div class="campo">${ico('busca')}<label class="so-leitor" for="clB">Buscar cliente</label><input id="clB" type="search" autocomplete="off" placeholder="Buscar por nome, ramo ou regime" value="${esc(FC.txt)}"></div></div><div class="tab"><div class="lin tit" aria-hidden="true"><span></span><span>Cliente</span><span>Regime</span><span class="exp" data-d="Cada quadrado é uma entrega do mês|Cheio está feito, vazio falta fazer e listrado espera documento">Entregas de janeiro</span><span>O que falta</span><span class="dir">Honorário</span></div><ul id="clT"></ul></div>`;
    $('#clB').addEventListener('input', (e) => {
      FC.txt = e.target.value;
      this.atualiza();
    });
    this.atualiza();
  },
  atualiza() {
    const l = { r: 0, a: 0, g: 0 };
    E.clientes.forEach((c) => l[luz(c.id)]++);
    $('#subt').textContent = this.sub();
    if (!$('#clL').children.length)
      $('#clL').innerHTML = [
        ['todos', 'Todos'],
        ['r', SITU.r],
        ['a', SITU.a],
        ['g', SITU.g],
      ]
        .map(
          ([k, n]) =>
            `<button type="button" class="lz ${k} refl" id="lz${k}" data-a="luz:${k}">${k === 'todos' ? '' : `<i class="bola ${k}"></i>`}<b id="ln${k}">0</b><span>${n}</span></button>`,
        )
        .join('');
    for (const k of ['todos', 'r', 'a', 'g']) {
      conta($('#ln' + k), k === 'todos' ? E.clientes.length : l[k], num, 500);
      $('#lz' + k).setAttribute('aria-pressed', FC.luz === k);
    }
    const b = limpo(FC.txt.trim()),
      v = E.clientes
        .filter(
          (c) => (FC.luz === 'todos' || luz(c.id) === FC.luz) && (!b || limpo(`${c.n} ${RAMOS[c.r]} ${REGIMES[c.g]} ${c.ct}`).includes(b)),
        )
        .sort((x, y) => 'rag'.indexOf(luz(x.id)) - 'rag'.indexOf(luz(y.id)) || x.n.localeCompare(y.n, 'pt-BR'));
    troca(
      $('#clT'),
      v
        .map(
          (c) =>
            `<li data-k="c:${c.id}"><button type="button" class="lin refl" data-a="cliente:${c.id}" data-f="c:${c.id}">${sinal(luz(c.id), 22)}<span class="no"><b>${esc(c.n)}</b><em>${RAMOS[c.r]}</em></span><span class="rg">${REGIMES[c.g]}</span><span class="mi">${mini(c) || '<em>Em fevereiro</em>'}</span><span class="fa ${luz(c.id)}">${esc(motivo(c))}</span><span class="dir ho">${rs(c.h)}</span></button></li>`,
        )
        .join('') ||
        `<li class="vazio">Nenhum cliente com esse filtro. <button type="button" class="lk" data-a="limpar">Limpar busca</button></li>`,
    );
  },
};
