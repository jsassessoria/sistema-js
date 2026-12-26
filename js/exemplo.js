'use strict';
/* Sistema da JS: dados de exemplo e regras. Nenhum nome ou valor aqui é de cliente real. */
const RAMOS = { ali: 'Alimentação', com: 'Comércio', ser: 'Serviços', sau: 'Saúde e educação' };
const REGIMES = { mei: 'MEI', sim: 'Simples Nacional', pre: 'Lucro Presumido' };
const CANAIS = { ind: 'Indicação', ins: 'Instagram', goo: 'Google', par: 'Parceiros' };
const ETAPAS = ['Contato', 'Diagnóstico', 'Proposta', 'Contrato', 'Fechado'];
/* meses do gráfico: 0 é fevereiro de 2026, 11 é janeiro de 2027 (o mês aberto), 12 em diante é previsão */
const MESES = ['fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez', 'jan', 'fev', 'mar', 'abr'];
const MESX = [
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
  'janeiro',
  'fevereiro',
  'março',
  'abril',
];
const HOJE = 11,
  JAN = 11;
const PERIODOS = { mes: ['Este mês', [11]], tri: ['3 meses', [9, 10, 11]], ano: ['12 meses', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]] };
const TIPOS = {
  receita: ['Receita', 'receita'],
  guia: ['Guias', 'guia'],
  doc: ['Documentos', 'doc'],
  hon: ['Honorários', 'hon'],
  cert: ['Certificado', 'cert'],
};
const SITU = { r: 'Com pendência', a: 'Falta alguma coisa', g: 'Em dia' };
const AVULSOS = [650, 2400, 7900, 5600, 900, 700, 1150, 800, 950, 1300, 1700, 0];
const GASTOS = [10200, 11300, 14600, 14100, 12300, 12200, 12900, 13000, 13400, 14300, 17900, 14900];
const SALDO0 = 6500;

function semente() {
  /* id, nome, ramo, regime, funcionários, honorário, mês de entrada (-1: antes de fev/26), honorário de janeiro, dia, contato, certificado, por onde chegou */
  const c = `padaria|Padaria Sol Nascente|ali|sim|4|780|-1|pago|8|Carla|setembro
moura|Auto Elétrica Moura|ser|sim|2|850|-1|atrasado|5|Sérgio|junho
marina|Marina Costa MEI|ser|mei|0|350|-1|atrasado|5|Marina|
bemestar|Studio Bem Estar|sau|sim|2|520|-1|pago|5|Renata|abril
pires|Mercadinho Pires|ali|sim|5|890|-1|pago|7|Antônio|agosto
vale|Transportes Vale|ser|sim|8|1150|-1|pago|5|Douglas|julho
raiz|Clínica Raiz|sau|pre|6|1250|-1|pago|5|Paula|20 de janeiro
beto|Oficina do Beto|ser|sim|1|540|-1|pago|6|Beto|maio
luanova|Loja Lua Nova|com|sim|1|750|10|atrasado|5|Bruna|dezembro|ind
aroma|Café Aroma|ali|sim|3|560|-1|pago|4|Lívia|outubro
atelie|Doce Ateliê|ali|mei|0|220|3|pago|5|Júlia||ins
petamigo|Pet Amigo|com|sim|2|590|-1|pago|5|Rafael|março
otica|Ótica Visão|com|sim|2|680|-1|pago|5|Cíntia|novembro
tecnofix|TecnoFix|ser|sim|1|560|-1|pago|7|Igor|junho
flor|Flor do Campo|com|sim|1|480|2|pago|5|Teresa|abril|goo
nona|Pizzaria Nona|ali|sim|6|820|-1|pago|5|Enzo|agosto
barbearia|Barbearia Norte|ser|mei|0|220|5|pago|5|Caio||ins
girassol|Escola Girassol|sau|sim|12|1180|-1|pago|5|Márcia|julho
vigor|Academia Vigor|sau|sim|4|720|4|pago|8|Diego|junho|ind
grafica|Gráfica Ideal|ser|sim|3|640|6|pago|5|Nélio|agosto|ind
iris|Moda Íris|com|sim|1|520|8|pago|6|Íris|outubro|ins
marceneiro|Casa do Marceneiro|com|sim|2|610|9|pago|5|Valdir|novembro|goo
lavarapido|Lava Rápido Jato|ser|sim|3|430|1|pago|7|Jonas|março|ind
helena|Dra. Helena Prado|sau|pre|1|690|-1|avencer|15|Helena|maio
sorvetes|Sorvetes Polar|ali|sim|2|380|11|avencer|20|Otávio|janeiro de 2028|goo
serra|Imobiliária Serra|ser|pre|3|880|11|avencer|20|Lúcia|janeiro de 2028|ind
foco|Estúdio Foco|ser|sim|0|420|3|pago|5|Nina|maio|par
hortifruti|Hortifruti Bom|ali|sim|4|520|7|pago|5|Dirce|setembro|ind`
    .split('\n')
    .map((l) => {
      const [id, n, r, g, f, h, e, pg, dia, ct, cert, canal] = l.split('|');
      return { id, n, r, g, f: +f, h: +h, e: +e, pg, dia: +dia, ct, cert: cert || '', canal: canal || '' };
    });
  /* id, empresa, etapa, valor por mês, canal, ramo, dias na etapa, contato, próximo passo */
  const o = `lotus|Studio Lótus|0|520|ind|sau|1|Marta|Marcar o diagnóstico
marcluz|Marcenaria Luz|0|480|ins|ser|2|Edu|Ligar depois das 14h
foodtruck|Food Truck 22|0|290|ins|ali|3|Kauê|Perguntar o faturamento
arco|Papelaria Arco|0|450|goo|com|4|Sônia|Retornar a mensagem
duarte|Elétrica Duarte|0|620|ind|ser|5|Duarte|Marcar o diagnóstico
casaverde|Casa Verde|1|780|ins|com|2|Lia|Diagnóstico hoje, às 16h
mirante|Pousada Mirante|1|1150|goo|ser|3|Hugo|Diagnóstico na quarta, às 15h
rafamotos|Rafa Motos|1|690|ind|com|6|Rafa|Pedir o extrato do Simples
porto|Bar do Porto|2|860|par|ali|2|Miguel|Saber se abriu a proposta
sorrir|Clínica Sorrir|2|1400|ind|sau|4|Aline|Ligar hoje sobre a proposta
aurora|Bistrô Aurora|3|750|ind|ali|1|Clara|Esperando a assinatura`
    .split('\n')
    .map((l) => {
      const [id, n, e, v, c, r, d, ct, px] = l.split('|');
      return { id, n, e: +e, v: +v, c, r, d: +d, ct, px };
    });
  /* oportunidades que não avançaram: mês, canal e ramo */
  const qt = [3, 4, 5, 4, 4, 3, 4, 4, 4, 6, 5, 1],
    cn = ['ins', 'goo', 'ins', 'ind', 'goo', 'ins', 'par', 'goo', 'ins', 'goo', 'ind', 'ins'],
    rm = ['com', 'ali', 'ser', 'com', 'sau', 'ser', 'ali'];
  let i = 0;
  const perdidos = qt.flatMap((q, m) => Array.from({ length: q }, () => ({ m, c: m === JAN ? 'ins' : cn[i % 12], r: rm[i++ % 7] })));
  const al = (id, cli, g, tipo, t, s, msg, trava) => ({ id, cli, g, tipo, t, s, msg, av: false, trava: trava || [] });
  return {
    v: 1,
    per: 'mes',
    ramo: null,
    clientes: c,
    opps: o,
    perdidos,
    alertas: [
      al(
        'a1',
        'moura',
        'r',
        'receita',
        '2 parcelas atrasadas na Receita',
        'Parcelamento do Simples, parcelas de novembro e dezembro.',
        'Oi, Sérgio! As parcelas de novembro e dezembro do parcelamento estão em aberto na Receita. Quer que eu mande as guias atualizadas para pagar hoje?',
      ),
      al(
        'a2',
        'padaria',
        'r',
        'receita',
        'DAS de novembro em aberto',
        'Valor de R$\u00a01.284,60, venceu em 21 de dezembro.',
        'Oi, Carla! O DAS de novembro da padaria está em aberto. Mando a guia atualizada e a de dezembro, que vence dia 20.',
      ),
      al(
        'a3',
        'marina',
        'r',
        'receita',
        'Declaração de 2025 não entregue',
        'Declaração anual do MEI, o prazo era 31 de maio.',
        'Oi, Marina! Falta entregar a sua declaração anual do MEI de 2025. Me passa quanto você faturou naquele ano que eu entrego hoje.',
      ),
      al(
        'a4',
        'padaria',
        'a',
        'guia',
        'Guia de dezembro pronta, falta enviar',
        'DAS de R$\u00a01.312,40, vence em 20 de janeiro.',
        'Oi, Carla! Segue a guia do DAS de dezembro, de R$\u00a01.312,40. Vence dia 20.',
      ),
      al(
        'a5',
        'beto',
        'a',
        'guia',
        'Guia de dezembro pronta, falta enviar',
        'DAS de R$\u00a0486,90, vence em 20 de janeiro.',
        'Oi, Beto! Segue a guia do DAS de dezembro, de R$\u00a0486,90. Vence dia 20.',
      ),
      al(
        'a6',
        'bemestar',
        'a',
        'doc',
        'Falta o extrato de dezembro',
        'Sem ele não dá para conferir o faturamento e gerar a guia do DAS.',
        'Oi, Renata! Para fechar dezembro falta só o extrato do banco. Você consegue me mandar hoje?',
        ['das'],
      ),
      al(
        'a7',
        'pires',
        'a',
        'doc',
        'Faltam as notas de compra',
        'Sem elas não dá para fechar a contabilidade de dezembro.',
        'Oi, Antônio! Para fechar dezembro faltam as notas de compra do mercadinho. Pode ser foto ou o arquivo do fornecedor.',
      ),
      al(
        'a8',
        'vale',
        'a',
        'doc',
        'Falta o ponto dos funcionários',
        'São 8 funcionários. Sem o ponto não dá para fechar o eSocial, que vence dia 15.',
        'Oi, Douglas! Preciso do ponto dos 8 funcionários para fechar o eSocial até dia 15. Me manda hoje?',
        ['esocial', 'fgts'],
      ),
      al(
        'a9',
        'raiz',
        'a',
        'cert',
        'Certificado vence em 9 dias',
        'A clínica usa o certificado para emitir nota e assinar o eSocial. Vence em 20 de janeiro.',
        'Oi, Paula! O certificado digital da clínica vence dia 20. Vamos marcar a renovação para esta semana?',
      ),
      al(
        'a10',
        'moura',
        'a',
        'hon',
        'Honorário de janeiro atrasado',
        'R$\u00a0850,00, venceu no dia 5.',
        'Oi, Sérgio! O honorário de janeiro, de R$\u00a0850,00, venceu no dia 5. Segue a chave Pix para facilitar.',
      ),
      al(
        'a11',
        'luanova',
        'a',
        'hon',
        'Honorário de janeiro atrasado',
        'R$\u00a0750,00, venceu no dia 5.',
        'Oi, Bruna! O honorário de janeiro, de R$\u00a0750,00, venceu no dia 5. Segue a chave Pix para facilitar.',
      ),
      al(
        'a12',
        'marina',
        'a',
        'hon',
        'Honorário de janeiro atrasado',
        'R$\u00a0350,00, venceu no dia 5.',
        'Oi, Marina! O honorário de janeiro, de R$\u00a0350,00, venceu no dia 5. Segue a chave Pix para facilitar.',
      ),
    ],
    tarefas: [
      { id: 't1', t: 'Enviar a guia de dezembro da Oficina do Beto', cli: 'beto', dia: 11, q: 'Auxiliar', al: 'a5' },
      { id: 't2', t: 'Enviar a guia de dezembro da Padaria Sol Nascente', cli: 'padaria', dia: 11, q: 'Auxiliar', al: 'a4' },
      { id: 't3', t: 'Pedir o extrato ao Studio Bem Estar', cli: 'bemestar', dia: 11, q: 'Auxiliar' },
      { id: 't4', t: 'Pedir as notas de compra ao Mercadinho Pires', cli: 'pires', dia: 11, q: 'Auxiliar' },
      { id: 't5', t: 'Pedir o ponto à Transportes Vale', cli: 'vale', dia: 11, q: 'Auxiliar' },
      { id: 't6', t: 'Confirmar as notas que se repetem', tela: 'notas', dia: 11, q: 'Jessica' },
      { id: 't7', t: 'Ligar para a Clínica Sorrir sobre a proposta', opp: 'sorrir', dia: 11, q: 'Jessica' },
      { id: 't8', t: 'Marcar a renovação do certificado da Clínica Raiz', cli: 'raiz', dia: 11, q: 'Jessica' },
      { id: 't17', t: 'Cobrar os honorários atrasados', tela: 'caixa', dia: 11, q: 'Auxiliar' },
      { id: 't18', t: 'Diagnóstico da Casa Verde, às 16h', opp: 'casaverde', dia: 11, q: 'Jessica' },
      { id: 't9', t: 'Conferir os Pix do fim de semana', dia: 11, q: 'Auxiliar', ok: true },
      { id: 't10', t: 'Mandar o contrato do Bistrô Aurora para assinar', opp: 'aurora', dia: 11, q: 'Jessica', ok: true },
      { id: 't11', t: 'Entregar a declaração atrasada da Marina Costa', cli: 'marina', dia: 12, q: 'Jessica', al: 'a3' },
      { id: 't12', t: 'Regularizar o parcelamento da Auto Elétrica Moura', cli: 'moura', dia: 12, q: 'Jessica', al: 'a1' },
      { id: 't13', t: 'Diagnóstico da Pousada Mirante, às 15h', opp: 'mirante', dia: 13, q: 'Jessica' },
      { id: 't14', t: 'Pedir à Imobiliária Serra os documentos do contador anterior', cli: 'serra', dia: 14, q: 'Auxiliar' },
      { id: 't15', t: 'Fechar o eSocial de dezembro', tela: 'prazos', dia: 15, q: 'Auxiliar', rep: true },
      { id: 't16', t: 'Conferir se todas as guias do DAS foram pagas', tela: 'prazos', dia: 21, q: 'Auxiliar', rep: true },
    ],
    /* quem já teve cada entrega feita */
    feitos: {
      esocial: 'padaria bemestar raiz beto luanova aroma tecnofix flor nona girassol vigor marceneiro helena hortifruti',
      das: 'moura marina pires vale luanova aroma atelie petamigo otica tecnofix flor nona barbearia girassol vigor grafica iris marceneiro lavarapido foco hortifruti',
      fgts: 'aroma nona girassol vigor marceneiro hortifruti',
      pis: '',
      irpj: '',
    },
    notas: [
      { id: 'n1', de: 'foco', para: 'Escola Girassol', v: 2400, st: 'pronta', m: true },
      { id: 'n2', de: 'tecnofix', para: 'Gráfica Ideal', v: 850, st: 'pronta', m: true },
      { id: 'n3', de: 'helena', para: 'Clínica Raiz', v: 3200, st: 'pronta', m: true },
      { id: 'n4', de: 'vigor', para: 'Casa do Marceneiro', v: 690, st: 'pronta', m: true },
      {
        id: 'n5',
        de: 'petamigo',
        para: 'Hotel Serra',
        v: 420,
        st: 'pedido',
        h: '8h03',
        txt: 'Jé, faz uma nota de R$\u00a0420 para o Hotel Serra?',
      },
      { id: 'n6', de: 'grafica', para: 'Pizzaria Nona', v: 1180, st: 'emitida', dia: 8 },
      { id: 'n7', de: 'raiz', para: 'Convênio Vida', v: 6400, st: 'emitida', dia: 8 },
      { id: 'n8', de: 'padaria', para: 'Escola Girassol', v: 960, st: 'emitida', dia: 7 },
      { id: 'n9', de: 'tecnofix', para: 'Ótica Visão', v: 380, st: 'emitida', dia: 7 },
      { id: 'n10', de: 'vale', para: 'Hortifruti Bom', v: 2250, st: 'emitida', dia: 6 },
    ],
    gastos: [
      { dia: 5, t: 'Aluguel', v: 2200 },
      { dia: 5, t: 'Salário', v: 2150 },
      { dia: 6, t: 'Sistema contábil', v: 690 },
      { dia: 7, t: 'Internet e telefone', v: 310 },
      { dia: 8, t: 'Material de escritório', v: 180 },
      { dia: 11, t: 'Energia', v: 620 },
    ],
    extras: [],
    avisados: {},
    conc: [],
    feed: [
      { id: 'f3', i: 'zap', t: 'Pet Amigo pediu uma nota pelo WhatsApp', h: '8h03' },
      { id: 'f2', i: 'receita', t: 'Receita conferida: 3 clientes com pendência', h: '6h12' },
      { id: 'f1', i: 'hon', t: 'Academia Vigor pagou o honorário', h: 'sexta' },
    ],
    vivo: { i: 0, on: true },
    min: 8 * 60 + 55,
    seq: 100,
  };
}

let E = semente();
const cliente = (id) => E.clientes.find((c) => c.id === id),
  opp = (id) => E.opps.find((o) => o.id === id),
  alerta = (id) => E.alertas.find((a) => a.id === id);
const noRamo = (l) => (E.ramo ? l.filter((x) => x.r === E.ramo) : l);
const alertasDe = (id) => E.alertas.filter((a) => a.cli === id);
const luz = (id) => {
  const l = alertasDe(id);
  return l.some((a) => a.g === 'r') ? 'r' : l.length ? 'a' : 'g';
};
const abertas = () => E.opps.filter((o) => o.e < 4);
const carteira = () => E.clientes;

/* entregas do mês. quem: quais clientes entram em cada uma */
const OBR = [
  {
    id: 'esocial',
    n: 'Fechamento do eSocial',
    dia: 15,
    s: 'Quem tem funcionário',
    verbo: 'Fechar',
    feito: 'fechados',
    quem: (c) => c.f > 0,
  },
  { id: 'das', n: 'DAS', dia: 20, s: 'Simples Nacional e MEI', verbo: 'Enviar', feito: 'guias enviadas', quem: (c) => c.g !== 'pre' },
  { id: 'fgts', n: 'FGTS', dia: 20, s: 'Quem tem funcionário', verbo: 'Enviar', feito: 'guias enviadas', quem: (c) => c.f > 0 },
  { id: 'pis', n: 'PIS e Cofins', dia: 25, s: 'Lucro Presumido', verbo: 'Enviar', feito: 'guias enviadas', quem: (c) => c.g === 'pre' },
  {
    id: 'irpj',
    n: 'IRPJ e CSLL do trimestre',
    dia: 29,
    s: 'Lucro Presumido',
    verbo: 'Enviar',
    feito: 'guias enviadas',
    quem: (c) => c.g === 'pre',
  },
];
const feitosDe = (id) => new Set(E.feitos[id].split(' ').filter(Boolean));
/* cada entrega: feita, pronta para enviar ou esperando documento. Só entra quem já era cliente em dezembro */
function entregas(id) {
  const o = OBR.find((x) => x.id === id),
    f = feitosDe(id);
  return E.clientes
    .filter((c) => c.e < JAN && o.quem(c))
    .map((c) => ({ c, st: f.has(c.id) ? 'feita' : alertasDe(c.id).some((a) => a.trava.includes(id)) ? 'espera' : 'pronta' }));
}

/* honorários de um mês: só de quem já era cliente */
const honMes = (m, l) =>
  soma(
    l.filter((c) => c.e <= m),
    (c) => c.h,
  );
const novosNoMes = (m, l, ini) =>
  soma(
    l.filter((c) => c.e <= m && c.e >= ini),
    (c) => c.h,
  );
function numeros(per = E.per) {
  const ms = PERIODOS[per][1],
    ini = ms[0],
    cs = noRamo(E.clientes).filter((c) => c.e <= JAN),
    novosJan = noRamo(E.clientes).filter((c) => c.e === JAN + 1);
  const ab = noRamo(abertas()),
    fech = [...cs.filter((c) => c.e >= ini), ...novosJan],
    perd = noRamo(E.perdidos).filter((p) => p.m >= ini);
  const canal = Object.keys(CANAIS)
    .map((k) => ({
      k,
      n: CANAIS[k],
      ab: ab.filter((o) => o.c === k).length,
      fe: fech.filter((c) => c.canal === k).length,
      pe: perd.filter((p) => p.c === k).length,
    }))
    .map((x) => ({ ...x, t: x.ab + x.fe + x.pe }));
  const novos = soma(ms, (m) => novosNoMes(m, cs, ini)),
    casa = soma(ms, (m) => honMes(m, cs)) - novos;
  const avul = E.ramo
    ? 0
    : soma(ms, (m) => AVULSOS[m]) +
      soma(
        E.extras.filter((x) => x.v > 0),
        (x) => x.v,
      );
  const atrasado = soma(
      cs.filter((c) => c.pg === 'atrasado'),
      (c) => c.h,
    ),
    avencer = soma(
      cs.filter((c) => c.pg === 'avencer'),
      (c) => c.h,
    ),
    previsto = novos + casa + avul;
  return {
    per,
    ms,
    ab,
    fech,
    perd,
    canal,
    opp: ab.length + fech.length + perd.length,
    oppV: soma(ab, (o) => o.v),
    fechV: soma(fech, (c) => c.h),
    novos,
    casa,
    avul,
    atrasado,
    avencer,
    previsto,
    caixa: previsto - atrasado - avencer,
    conv: fech.length + perd.length ? fech.length / (fech.length + perd.length) : 0,
  };
}
/* 12 meses de entradas e saídas, mais 3 de previsão. O mês aberto usa o previsto */
function serie() {
  const cs = noRamo(E.clientes),
    ex = soma(
      E.extras.filter((x) => x.v > 0),
      (x) => x.v,
    ),
    gx = soma(
      E.extras.filter((x) => x.v < 0),
      (x) => -x.v,
    );
  return MESES.map((n, m) => {
    const h = honMes(m, cs),
      av = E.ramo ? 0 : m < JAN ? AVULSOS[m] : m === JAN ? ex : AVULSOS[m - 12];
    return {
      m,
      n,
      hon: h,
      av,
      ent: h + av,
      sai: E.ramo ? null : (m < JAN ? GASTOS[m] : GASTOS[JAN]) + (m === JAN ? gx : 0),
      prev: m >= JAN,
    };
  });
}
const gastoJan = () =>
  soma(E.gastos, (g) => g.v) +
  soma(
    E.extras.filter((x) => x.v < 0),
    (x) => -x.v,
  );
const recebidoJan = () =>
  soma(
    E.clientes.filter((c) => c.e <= JAN && c.pg === 'pago'),
    (c) => c.h,
  ) +
  soma(
    E.extras.filter((x) => x.v > 0),
    (x) => x.v,
  );
const emConta = () => {
  let s = SALDO0;
  for (let m = 0; m < JAN; m++) s += honMes(m, E.clientes) + AVULSOS[m] - GASTOS[m];
  return s + recebidoJan() - gastoJan();
};
const movimentos = () =>
  [
    ...E.clientes
      .filter((c) => c.pg === 'pago' && c.e <= JAN)
      .map((c) => ({ id: 'p:' + c.id, dia: c.dia, t: c.n, s: 'Honorário', v: c.h, h: c.hh || '' })),
    ...E.gastos.map((g, i) => ({ id: 'g:' + i, dia: g.dia, t: g.t, s: 'Saída', v: -g.v })),
    ...E.extras.map((x) => ({ id: x.id, dia: x.dia, t: x.t, s: x.v > 0 ? 'Entrada avulsa' : 'Saída', v: x.v, h: 'z' })),
  ].sort((a, b) => b.dia - a.dia || (b.h || '').localeCompare(a.h || '') || b.v - a.v);

/* ações. Todas mexem no estado e avisam as telas */
const ouvintes = new Set();
/* tarefa que se resolve sozinha quando o assunto dela acaba em outra tela */
function arruma() {
  for (const t of E.tarefas)
    if (
      !t.ok &&
      ((t.tela === 'notas' && !E.notas.some((n) => n.st === 'pronta')) ||
        (t.tela === 'caixa' && !E.clientes.some((c) => c.pg === 'atrasado')) ||
        (t.al && !alerta(t.al)))
    )
      t.ok = true;
}
const avisaTelas = (oq = '') => {
  arruma();
  ouvintes.forEach((f) => f(oq));
};
const novoId = (p) => p + ++E.seq;
const A = {
  resolve(id) {
    const a = alerta(id);
    if (!a) return;
    E.alertas = E.alertas.filter((x) => x.id !== id);
    if (a.tipo === 'guia') {
      const f = feitosDe('das');
      f.add(a.cli);
      E.feitos.das = [...f].join(' ');
    }
    if (a.tipo === 'hon') {
      const c = cliente(a.cli);
      if (c.pg !== 'pago') {
        c.pg = 'pago';
        c.dia = HOJE;
        c.hh = String(++E.seq);
      }
    }
    avisaTelas('alertas');
  },
  avisa(id) {
    const a = alerta(id);
    if (a) {
      a.av = true;
      avisaTelas('alertas');
    }
  },
  paga(cid) {
    const c = cliente(cid);
    if (!c || c.pg === 'pago') return;
    c.pg = 'pago';
    c.dia = HOJE;
    c.hh = String(++E.seq);
    E.alertas = E.alertas.filter((a) => !(a.cli === cid && a.tipo === 'hon'));
    avisaTelas('caixa');
  },
  move(id, e) {
    const o = opp(id);
    if (!o || o.e === e) return;
    if (e === 4) return A.fecha(id);
    o.e = e;
    o.d = 0;
    avisaTelas('pipeline');
  },
  /* fechou: vira cliente, com honorário a partir de fevereiro, e abre as tarefas de entrada */
  fecha(id) {
    const o = opp(id);
    if (!o || o.e === 4) return;
    o.e = 4;
    o.d = 0;
    E.clientes.push({
      id: 'c_' + o.id,
      n: o.n,
      r: o.r,
      g: 'sim',
      f: 0,
      h: o.v,
      e: JAN + 1,
      pg: 'comeca',
      dia: 5,
      ct: o.ct,
      cert: 'janeiro de 2028',
      canal: o.c,
      novo: true,
    });
    for (const [t, dia, q] of [
      ['Mandar o manual de boas-vindas', 11, 'Auxiliar'],
      ['Pedir os documentos do contador anterior', 12, 'Auxiliar'],
      ['Fazer a procuração na Receita', 13, 'Jessica'],
      ['Cadastrar no sistema contábil', 14, 'Auxiliar'],
    ])
      E.tarefas.push({ id: novoId('t'), t: `${t}: ${o.n}`, cli: 'c_' + o.id, dia, q });
    avisaTelas('fechou');
  },
  novaOpp(o) {
    const x = { id: novoId('o'), e: 0, d: 0, px: 'Marcar o diagnóstico', ...o };
    E.opps.unshift(x);
    avisaTelas('pipeline');
    return x;
  },
  perde(id) {
    const o = opp(id);
    if (!o || o.e === 4) return;
    E.opps = E.opps.filter((x) => x.id !== id);
    E.perdidos.push({ m: JAN, c: o.c, r: o.r });
    avisaTelas('pipeline');
  },
  tarefa(id, ok) {
    const t = E.tarefas.find((x) => x.id === id);
    if (!t) return;
    t.ok = ok;
    if (ok && t.al && alerta(t.al)) return A.resolve(t.al);
    avisaTelas('tarefas');
  },
  novaTarefa(t) {
    E.tarefas.push({ id: novoId('t'), dia: HOJE, q: 'Jessica', ...t });
    avisaTelas('tarefas');
  },
  entrega(ob, cid, sim = true) {
    const f = feitosDe(ob);
    sim ? f.add(cid) : f.delete(cid);
    E.feitos[ob] = [...f].join(' ');
    if (ob === 'das' && sim) {
      const a = E.alertas.find((x) => x.cli === cid && x.tipo === 'guia');
      if (a) return A.resolve(a.id);
    }
    avisaTelas('prazos');
  },
  nota(id, st) {
    const n = E.notas.find((x) => x.id === id);
    if (!n) return;
    n.st = st;
    if (st === 'emitida') {
      n.dia = HOJE;
      n.o = ++E.seq;
    }
    avisaTelas('notas');
  },
  marca(id, m) {
    const n = E.notas.find((x) => x.id === id);
    if (n) {
      n.m = m;
      avisaTelas('notas');
    }
  },
  lanca(t, v) {
    E.extras.push({ id: novoId('x'), dia: HOJE, t, v });
    avisaTelas('caixa');
  },
  noticia(i, t) {
    E.min += 2;
    E.feed.unshift({ id: novoId('f'), i, t, h: `${(E.min / 60) | 0}h${String(E.min % 60).padStart(2, '0')}` });
    E.feed.length = Math.min(E.feed.length, 9);
  },
};
