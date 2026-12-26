'use strict';
/* telas: prazos, notas e caixa */
const FP = {};
TELAS.prazos = {
  nome: 'Prazos',
  icone: 'prazos',
  titulo: () => 'Prazos',
  sub: () => (cel() ? 'Janeiro de 2027' : 'O que o escritório entrega em janeiro'),
  monta(r) {
    const p = (d) => (((d - 1) / 30) * 100).toFixed(2);
    r.innerHTML = `<div class="regua" aria-hidden="true"><div class="trl"><i class="feito"></i>${Array.from({ length: 31 }, (_, i) => `<i class="tq${(i + 1) % 5 === 0 || i === 0 ? ' g' : ''}" style="left:${p(i + 1)}%"></i>`).join('')}<b class="hj" style="left:${p(HOJE)}%"><span>Hoje, 11</span></b>${[15, 20, 25, 29].map((d) => `<b class="mk" style="left:${p(d)}%" id="mk${d}"><span>${d}</span></b>`).join('')}</div></div>
      <p class="chave"><span><i class="me feita"></i>Feito</span><span><i class="me pronta"></i>Falta fazer</span><span><i class="me espera"></i>Esperando documento</span></p><div id="pzL"></div>`;
    this.atualiza();
  },
  atualiza() {
    const L = $('#pzL');
    if (!L.children.length)
      L.innerHTML = OBR.map(
        (o) =>
          `<section class="ob" id="ob${o.id}"><header>${diaMes(o.dia)}<div><h2>${o.n}</h2><p>${o.s}</p></div><p class="qt"><b id="oq${o.id}">0</b><span id="ot${o.id}"></span></p><button type="button" class="bt refl" data-a="lote:${o.id}" id="obt${o.id}"></button></header>${barra('oB' + o.id)}<div class="bolas" id="oL${o.id}"></div></section>`,
      ).join('');
    for (const o of OBR) {
      const l = entregas(o.id),
        f = l.filter((x) => x.st === 'feita').length,
        p = l.filter((x) => x.st === 'pronta').length;
      conta($('#oq' + o.id), f, num, 400);
      $('#ot' + o.id).textContent = `de ${l.length} ${o.feito}`;
      larg('oB' + o.id, f / l.length);
      const b = $('#obt' + o.id);
      b.disabled = !p || FP[o.id];
      b.innerHTML = FP[o.id]
        ? 'Enviando'
        : p
          ? `${o.verbo} ${p === 1 ? 'a que falta' : `as ${p} que faltam`}`
              .replace('Fechar as', 'Fechar os')
              .replace('Fechar a que', 'Fechar o que')
          : f === l.length
            ? `${ico('ok')}Tudo feito`
            : 'Esperando documento';
      const h = $('#oL' + o.id);
      if (h.children.length !== l.length)
        h.innerHTML = l.map((x) => `<button type="button" class="me" data-a="entrega:${o.id},${x.c.id}"></button>`).join('');
      l.forEach((x, i) => {
        const e = h.children[i],
          tx = { feita: 'Feito', pronta: o.verbo === 'Fechar' ? 'Falta fechar' : 'Falta enviar', espera: 'Esperando documento' }[x.st];
        e.className = 'me ' + x.st;
        e.dataset.d = `${x.c.n}|${tx}`;
        e.setAttribute('aria-label', `${x.c.n}: ${tx.toLowerCase()}`);
        e.setAttribute('aria-pressed', x.st === 'feita');
      });
      $('#ob' + o.id).classList.toggle('pronto', f === l.length);
    }
  },
};
/* envia uma depois da outra, para ver a fila andando */
async function emLote(ob) {
  const o = OBR.find((x) => x.id === ob),
    l = entregas(ob)
      .filter((x) => x.st === 'pronta')
      .map((x) => x.c.id);
  if (!l.length || FP[ob]) return;
  const antes = JSON.stringify(E);
  FP[ob] = true;
  for (const id of l) {
    A.entrega(ob, id);
    if (!reduz) await new Promise((r) => setTimeout(r, lim(900 / l.length, 55, 170)));
  }
  FP[ob] = false;
  avisaTelas('prazos');
  const e = entregas(ob).filter((x) => x.st === 'espera').length;
  Avisos.mostra(
    `${o.n}: ${l.length === 1 ? '1 entrega feita' : `${l.length} entregas feitas`}${e ? `. ${e === 1 ? 'Falta 1, que espera' : `Faltam ${e}, que esperam`} documento` : ''}`,
    { acao: () => volta(antes) },
  );
}

/* ---------- notas ---------- */
TELAS.notas = {
  nome: 'Notas',
  icone: 'notas',
  titulo: () => 'Notas',
  sub: () => {
    const n = E.notas.filter((x) => x.st === 'pronta').length;
    return n ? `${cel() ? n : n === 1 ? '1 pronta' : `${n} prontas`} para confirmar` : 'Nenhuma para confirmar';
  },
  monta(r) {
    r.innerHTML = `<div class="duas largo"><section><h2 class="gt">Prontas para confirmar</h2><ul class="nts" id="ntP"></ul><div id="ntB"></div></section><section><h2 class="gt">Pedidos no WhatsApp</h2><div id="ntZ"></div></section></div><section class="emi"><h2 class="gt">Emitidas em janeiro</h2><ul class="nts" id="ntE"></ul></section>`;
    this.atualiza();
  },
  atualiza() {
    $('#subt').textContent = this.sub();
    const de = (n) => cliente(n.de).n,
      p = E.notas.filter((n) => n.st === 'pronta'),
      m = p.filter((n) => n.m),
      v = soma(m, (n) => n.v);
    troca(
      $('#ntP'),
      p
        .map(
          (n) =>
            `<li class="nt" data-k="n:${n.id}"><button type="button" class="ck" role="checkbox" aria-checked="${!!n.m}" data-a="marca:${n.id}" data-f="n:${n.id}" aria-label="${esc(de(n))} para ${esc(n.para)}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="7"/><path d="M7 12.6l3.4 3.2 6.8-7.4" pathLength="1"/></svg></button><span><b>${esc(de(n))}</b><em>para ${esc(n.para)}</em></span><strong>${rsc(n.v)}</strong></li>`,
        )
        .join('') || `<li class="calmo peq"><i>${ico('ok')}</i><p>As notas que se repetem todo mês já saíram.</p></li>`,
    );
    $('#ntB').innerHTML = p.length
      ? `<button type="button" class="bt cheio grande refl" data-a="confirmar" ${m.length ? '' : 'disabled'}>${m.length ? `Confirmar ${pl(m.length, 'nota', 'notas')}, ${rsc(v)}` : 'Marque as notas que vão sair'}</button>`
      : '';
    const z = E.notas.filter((n) => n.h);
    troca(
      $('#ntZ'),
      z
        .map(
          (n) =>
            `<article class="pz" data-k="z:${n.id}"><p class="bal">${esc(n.txt)}</p><footer><span>${esc(de(n))}, às ${n.h}</span></footer><div class="rasc ${n.st}"><span><b>${esc(de(n))}</b><em>para ${esc(n.para)}</em></span><strong>${rsc(n.v)}</strong>${n.st === 'pedido' ? `<button type="button" class="bt refl" data-a="emitir:${n.id}">Confirmar rascunho</button>` : `<i class="carimbo">Emitida</i>`}</div></article>`,
        )
        .join(''),
    );
    troca(
      $('#ntE'),
      E.notas
        .filter((n) => n.st === 'emitida')
        .sort((a, b) => b.dia - a.dia || (b.o || 0) - (a.o || 0))
        .map(
          (n) =>
            `<li class="nt" data-k="e:${n.id}"><span class="data"><b>${n.dia}</b>jan</span><span><b>${esc(de(n))}</b><em>para ${esc(n.para)}</em></span><strong>${rsc(n.v)}</strong></li>`,
        )
        .join(''),
    );
  },
};
async function confirmaNotas(ids) {
  if (!ids.length) return;
  const antes = JSON.stringify(E),
    v = soma(ids, (i) => E.notas.find((n) => n.id === i).v);
  for (const id of ids) {
    const e = $(`#ntP [data-k="n:${id}"]`);
    if (e && !reduz) {
      e.classList.add('sai');
      const c = document.createElement('i');
      c.className = 'carimbo bate';
      c.textContent = 'Emitida';
      e.append(c);
      await new Promise((r) => setTimeout(r, ids.length > 1 ? 260 : 420));
    }
    A.nota(id, 'emitida');
  }
  Avisos.mostra(`${ids.length === 1 ? '1 nota emitida' : `${ids.length} notas emitidas`}, ${rsc(v)} (simulação)`, {
    acao: () => volta(antes),
  });
}

/* ---------- caixa ---------- */
const PG = { pago: 'Pago', atrasado: 'Atrasado', avencer: 'A vencer', comeca: 'Começa em fevereiro' };
let grafCx = null;
TELAS.caixa = {
  nome: 'Caixa',
  icone: 'caixa',
  titulo: () => 'Caixa',
  sub: () => 'Janeiro, até hoje',
  monta(r) {
    r.innerHTML = `<div class="tira q4"><div><b id="c1">0</b><span>em conta hoje</span></div><div><b id="c2">0</b><span>entraram em janeiro</span></div><div><b id="c3">0</b><span>saíram em janeiro</span></div><div><b id="c4">0</b><span>faltam receber</span></div></div>
      <section class="bl solto"><div class="cab"><h2>Entradas, saídas e os próximos três meses</h2><ul class="leg"><li class="e">Entradas</li><li class="s">Saídas</li><li class="p">Previsão</li></ul></div><div class="graf alto" id="gCx"></div><details class="nums"><summary>Ver os números em tabela</summary><div class="scroll"><table><thead><tr><th>Mês</th><th>Honorários</th><th>Avulsos</th><th>Saídas</th><th>Sobra</th></tr></thead><tbody id="cxT"></tbody></table></div><p class="nota-g">A previsão usa os honorários de hoje, os avulsos do mesmo mês do ano passado e as saídas de janeiro.</p></details></section>
      <div class="duas largo"><section><h2 class="gt">Honorários de janeiro</h2><div class="moedas" id="cxM"></div><p class="chave"><span><i class="moe pago"></i>Pago</span><span><i class="moe atrasado"></i>Atrasado</span><span><i class="moe avencer"></i>A vencer</span></p><ul class="dev" id="cxD"></ul></section><section><div class="cab"><h2 class="gt">Últimos lançamentos</h2><button type="button" class="lk" data-a="novo:lanc">Novo lançamento</button></div><ul class="movs" id="cxL"></ul></section></div>`;
    grafCx = new EntraSai($('#gCx'), { pontos: 15 });
    this.atualiza();
  },
  atualiza() {
    const cs = E.clientes.filter((c) => c.e <= JAN),
      falta = cs
        .filter((c) => c.pg !== 'pago')
        .sort((a, b) => (a.pg === 'atrasado' ? 0 : 1) - (b.pg === 'atrasado' ? 0 : 1) || a.dia - b.dia);
    conta($('#c1'), emConta(), rs);
    conta($('#c2'), recebidoJan(), rs);
    conta($('#c3'), gastoJan(), rs);
    conta(
      $('#c4'),
      soma(falta, (c) => c.h),
      rs,
    );
    const r = E.ramo;
    E.ramo = null;
    const s = serie();
    E.ramo = r;
    grafCx.agora = recebidoJan();
    grafCx.dados(s, null);
    $('#cxT').innerHTML = s
      .map(
        (x) =>
          `<tr class="${x.prev ? 'pv' : ''}"><th scope="row">${x.n}/${x.m < JAN ? 26 : 27}${x.prev ? ', prev.' : ''}</th><td>${num(x.hon)}</td><td>${num(x.av)}</td><td>${num(x.sai)}</td><td>${num(x.ent - x.sai)}</td></tr>`,
      )
      .join('');
    cs.forEach((c) => (c.pg0 ??= c.pg));
    const M = $('#cxM'),
      od = [...cs].sort((a, b) => ['pago', 'atrasado', 'avencer'].indexOf(a.pg0) - ['pago', 'atrasado', 'avencer'].indexOf(b.pg0));
    if (M.children.length !== od.length)
      M.innerHTML = od.map((c) => `<button type="button" class="moe" data-a="cliente:${c.id}" id="mo_${c.id}"><i></i></button>`).join('');
    for (const c of od) {
      const e = $('#mo_' + CSS.escape(c.id));
      if (!e) continue;
      const v = e.dataset.st;
      if (v !== c.pg) {
        e.className = 'moe ' + c.pg;
        if (v && !reduz)
          e.animate(
            [
              { transform: 'rotateY(0)' },
              { transform: 'rotateY(540deg) translateY(-14px)', offset: 0.6 },
              { transform: 'rotateY(720deg)' },
            ],
            { duration: 900, easing: 'cubic-bezier(.3,.6,.2,1)' },
          );
        e.dataset.st = c.pg;
      }
      e.dataset.d = `${c.n}|${rs(c.h)}, ${PG[c.pg].toLowerCase()}`;
      e.setAttribute('aria-label', `${c.n}: ${rs(c.h)}, ${PG[c.pg].toLowerCase()}`);
    }
    troca(
      $('#cxD'),
      falta
        .map(
          (c) =>
            `<li data-k="h:${c.id}">${c.pg === 'atrasado' ? sinal('r', 20) : '<i class="aro-v"></i>'}<span><b>${esc(c.n)}</b><em>${c.pg === 'atrasado' ? 'Venceu' : 'Vence'} no dia ${c.dia}</em></span><strong>${rs(c.h)}</strong><span class="acs">${c.pg === 'atrasado' ? `<button type="button" class="bt refl" data-a="cobrar:${c.id}">Cobrar</button>` : ''}<button type="button" class="bt refl" data-a="recebi:${c.id}" data-f="h:${c.id}">Recebi</button></span></li>`,
        )
        .join('') || `<li class="calmo peq"><i>${ico('ok')}</i><p>Todos os honorários de janeiro foram pagos.</p></li>`,
    );
    troca(
      $('#cxL'),
      movimentos()
        .slice(0, 9)
        .map(
          (m) =>
            `<li data-k="m:${m.id}"><i class="${m.v > 0 ? 'en' : 'sa'}">${ico(m.v > 0 ? 'entra' : 'sai')}</i><span><b>${esc(m.t)}</b><em>${m.s}, dia ${m.dia}</em></span><strong>${rs(m.v)}</strong></li>`,
        )
        .join(''),
    );
  },
  sai() {
    grafCx?.fim();
    grafCx = null;
  },
};
