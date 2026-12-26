/*
 * Busca as notícias do dia e atualiza a pasta dados/.
 * O GitHub roda este arquivo sozinho, uma vez por dia. Não precisa instalar nada.
 *
 * O que ele faz:
 *   1. lê as listas de notícias (RSS) dos sites em FONTES, se cada site permitir;
 *   2. fica só com o que interessa a um escritório de contabilidade;
 *   3. guarda título, data e link em dados/noticias.js. O texto continua no site de origem;
 *   4. olha a página de preço de cada concorrente e avisa quando um valor some de lá.
 *
 * As notícias com "fixo": true foram escritas à mão e nunca são apagadas por ele.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const PASTA = process.env.PASTA_DADOS || join(dirname(fileURLToPath(import.meta.url)), '..', 'dados');
const AGENTE = `SistemaJS-Noticias/1.0 (+https://github.com/${process.env.GITHUB_REPOSITORY || 'sistema-js'})`;

/* Para acompanhar outro site, acrescente uma linha com o endereço do RSS dele. */
const FONTES = process.env.FONTES
  ? JSON.parse(process.env.FONTES)
  : [
      { nome: 'Receita Federal', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/RSS', so: '/assuntos/noticias/' },
      { nome: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss/economia/feed.xml' },
      { nome: 'Conselho Federal de Contabilidade', url: 'https://cfc.org.br/feed/' },
      { nome: 'Fenacon', url: 'https://fenacon.org.br/feed/' },
    ];

const DIAS_NA_LISTA = 45;
const MAXIMO = 30;
const POR_FONTE = 6;

/* Assunto de cada notícia. A primeira regra que combinar com o título vale. */
const ASSUNTOS = [
  ['mei', /\bMEIs?\b|microempreendedor/i],
  ['folha', /e-?social|\bFGTS\b|sal[aá]rio m[ií]nimo|jornada de trabalho|escala 6 ?x ?1|13[ºo°] sal[aá]rio|d[eé]cimo terceiro|folha de pagamento|desonera[cç][aã]o|vale[- ]refei[cç][aã]o|empregador|contribui[cç][aã]o previdenci[aá]ria/i],
  ['impostos', /simples nacional|\bPGDAS|\bDAS\b|\bDEFIS\b|\bCBS\b|\bIBS\b|split payment|reforma tribut|\bPIS\b|\bCofins\b|\bIRPJ\b|\bCSLL\b|\bICMS\b|\bISS\b|lucro (presumido|real)|notas? fisca(l|is)|\bNFS?-?e\b|\bNFC-?e\b|\bDCTF|\bECD\b|\bECF\b|\bSped\b|parcelamento|d[ií]vida ativa|transa[cç][aã]o tribut|imposto de renda|\bDIRPF\b|malha fina|\bCNPJ\b|micro e pequenas empresas|pequenos neg[oó]cios|contador|contabilidade|contabilista|obriga[cç][oõ]es acess[oó]rias/i],
];

/* Quem da carteira a notícia interessa. */
const QUEM = [
  ['mei', /\bMEIs?\b|microempreendedor/i],
  ['sim', /simples nacional|\bPGDAS|\bDEFIS\b|\bDAS\b/i],
  ['func', /e-?social|\bFGTS\b|sal[aá]rio m[ií]nimo|jornada de trabalho|escala 6 ?x ?1|13[ºo°] sal[aá]rio|folha de pagamento|empregador/i],
  ['pre', /lucro presumido|\bPIS\b|\bCofins\b|\bIRPJ\b|\bCSLL\b/i],
];

/* Assuntos dos mesmos sites que não servem para o escritório. */
const DE_FORA = /apreen[ds]|coca[ií]na|maconha|drogas?\b|contraband|descaminho|cigarro|leil[aã]o|alf[aâ]ndega|aduan|aeroporto|\bporto d[eo]\b|muamba|opera[cç][aã]o (conjunta|policial|padr[aã]o)|pol[ií]cia|concurso p[uú]blico|carrossel|bolsa fecha|ibovespa|d[oó]lar (cai|sobe|fecha)/i;

/* ---------- ajudas ---------- */
const hoje = (process.env.HOJE || new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date())).slice(0, 10);
const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const reais = (v) => 'R$ ' + v.toLocaleString('pt-BR');
const juntar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1));

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ordm: 'º', ordf: 'ª', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', atilde: 'ã', otilde: 'õ', acirc: 'â', ecirc: 'ê', ocirc: 'ô', ccedil: 'ç', agrave: 'à', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Atilde: 'Ã', Otilde: 'Õ', Ccedil: 'Ç' };
const semEntidades = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (tudo, e) => {
    if (e[0] !== '#') return ENTIDADES[e] ?? ENTIDADES[e.toLowerCase()] ?? tudo;
    const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
  });
const limpo = (s = '') =>
  semEntidades(semEntidades(s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const paraData = (s) => {
  const d = new Date(limpo(s));
  return isNaN(d) ? '' : new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(d);
};

async function pega(url, limite = 3e6) {
  const r = await fetch(url, { headers: { 'User-Agent': AGENTE, Accept: 'application/rss+xml, application/xml, text/html;q=0.9, */*;q=0.5' }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Object.assign(new Error('resposta ' + r.status), { status: r.status });
  return (await r.text()).slice(0, limite);
}

/* Respeita o robots.txt: se o site não quer visita automática naquele endereço, ele fica de fora. */
const regras = new Map();
async function podeVisitar(url) {
  const u = new URL(url);
  if (!regras.has(u.origin)) {
    let texto = '';
    try {
      texto = await pega(u.origin + '/robots.txt', 5e5);
    } catch (e) {
      if (!(e.status >= 400 && e.status < 500)) throw new Error('robots.txt não respondeu');
    }
    const grupos = [];
    let g = null;
    let abriu = false;
    for (const linha of texto.split(/\r?\n/)) {
      const m = linha.replace(/#.*/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
      if (!m) continue;
      const k = m[1].toLowerCase();
      if (k === 'user-agent') {
        if (!abriu) grupos.push((g = { nomes: [], lista: [] }));
        g.nomes.push(m[2].toLowerCase());
        abriu = true;
      } else {
        abriu = false;
        if (g && (k === 'allow' || k === 'disallow') && m[2]) g.lista.push([k === 'allow', m[2]]);
      }
    }
    const meu = grupos.filter((x) => x.nomes.some((n) => n !== '*' && AGENTE.toLowerCase().startsWith(n)));
    regras.set(u.origin, (meu.length ? meu : grupos.filter((x) => x.nomes.includes('*'))).flatMap((x) => x.lista));
  }
  let melhor = [true, -1];
  for (const [libera, trecho] of regras.get(u.origin)) {
    const re = new RegExp('^' + trecho.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$'));
    if (re.test(u.pathname + u.search) && (trecho.length > melhor[1] || (trecho.length === melhor[1] && libera))) melhor = [libera, trecho.length];
  }
  return melhor[0];
}

/* Lê RSS 2.0, RSS 1.0 (o da Receita) e Atom. */
function leLista(xml) {
  const blocos = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  const campo = (b, nomes) => {
    for (const n of nomes) {
      const m = b.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
      if (m && limpo(m[1])) return m[1];
    }
    return '';
  };
  return blocos.map((b) => ({
    titulo: limpo(campo(b, ['title'])),
    link: limpo(campo(b, ['link'])) || limpo((b.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/i) || b.match(/<link[^>]*href=["']([^"']+)/i) || b.match(/rdf:about=["']([^"']+)/i) || [])[1] || ''),
    data: paraData(campo(b, ['pubDate', 'dc:date', 'published', 'updated'])),
  }));
}

function classifica(titulo) {
  if (DE_FORA.test(titulo)) return null;
  const cat = ASSUNTOS.find(([, r]) => r.test(titulo))?.[0];
  return cat ? { cat, quem: QUEM.filter(([, r]) => r.test(titulo)).map(([q]) => q) } : null;
}

/* Os arquivos de dados são JavaScript com um JSON dentro: abre, mexe e grava com o mesmo começo. */
async function abre(nome) {
  const caminho = join(PASTA, nome);
  const texto = await readFile(caminho, 'utf8');
  const i = texto.indexOf('{', texto.indexOf('window.'));
  return { dados: JSON.parse(texto.slice(i, texto.lastIndexOf('}') + 1)), grava: (d) => writeFile(caminho, texto.slice(0, i) + JSON.stringify(d, null, 2) + ';\n') };
}

/* ---------- 1. notícias ---------- */
async function buscaNoticias(arquivo) {
  const { itens } = arquivo.dados;
  const links = new Set(itens.map((n) => n.url));
  const titulos = new Set(itens.map((n) => simples(n.t)));
  let responderam = 0;
  for (const f of FONTES) {
    try {
      if (!(await podeVisitar(f.url))) {
        console.log(`- ${f.nome}: o site pede para não ser visitado por robô, fica de fora`);
        continue;
      }
      const lista = leLista(await pega(f.url));
      responderam++;
      let novas = 0;
      for (const n of lista) {
        if (novas >= POR_FONTE) break;
        if (n.titulo.length < 18 || !/^https?:\/\//i.test(n.link) || /\/view\/?$/.test(n.link)) continue;
        if (f.so && !n.link.includes(f.so)) continue;
        const idade = n.data ? diasEntre(n.data, hoje) : 99;
        if (idade > 20 || idade < -1) continue;
        const c = classifica(n.titulo);
        if (!c || links.has(n.link) || titulos.has(simples(n.titulo))) continue;
        links.add(n.link);
        titulos.add(simples(n.titulo));
        itens.push({ id: 'n' + createHash('sha1').update(n.link).digest('hex').slice(0, 10), dt: n.data, cat: c.cat, quem: c.quem, t: n.titulo.length > 150 ? n.titulo.slice(0, 147).replace(/\s+\S*$/, '') + '…' : n.titulo, fonte: f.nome, url: n.link });
        novas++;
      }
      console.log(`- ${f.nome}: ${lista.length} lidas, ${novas} novas`);
    } catch (e) {
      console.log(`- ${f.nome}: não respondeu desta vez (${e.message})`);
    }
  }
  return responderam;
}

/* ---------- 2. preços dos concorrentes ---------- */
/* Só acompanha os valores que consegue ver no site. Um valor precisa sumir dois dias seguidos para virar aviso. */
const temPreco = (texto, v) => new RegExp(`R\\$\\s*${v.toLocaleString('pt-BR').replace('.', '\\.?')}(?!\\d|\\.\\d{3})`).test(texto);
async function vigiaPrecos(conc, noticias) {
  for (const c of conc.dados.itens) {
    if (!c.precos?.length || !/^https?:/.test(c.url || '')) continue;
    try {
      if (!(await podeVisitar(c.url))) {
        console.log(`- ${c.n}: o site pede para não ser visitado por robô`);
        continue;
      }
      const texto = limpo((await pega(c.url)).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' '));
      const achou = c.precos.filter((v) => temPreco(texto, v));
      if (!c.vistos) {
        c.vistos = achou;
        console.log(`- ${c.n}: ${achou.length ? 'vai acompanhar ' + juntar(achou.map(reais)) : 'o site não mostra o preço para robô, não dá para acompanhar'}`);
        continue;
      }
      if (!c.vistos.length) continue;
      const sumiram = c.vistos.filter((v) => !achou.includes(v));
      if (!sumiram.length) {
        delete c.faltas;
        delete c.faltasDias;
        console.log(`- ${c.n}: preços iguais`);
        continue;
      }
      if (c.faltas !== hoje) c.faltasDias = c.faltas && diasEntre(c.faltas, hoje) <= 2 ? (c.faltasDias || 1) + 1 : 1;
      c.faltas = hoje;
      console.log(`- ${c.n}: ${juntar(sumiram.map(reais))} não apareceu (dia ${c.faltasDias})`);
      if (c.faltasDias < 2) continue;
      noticias.push({ id: `preco-${c.id}-${hoje}`, dt: hoje, cat: 'concorrentes', conc: c.id, quem: [], t: `${c.n} mexeu nos preços do site`, r: `${juntar(sumiram.map(reais))} ${sumiram.length === 1 ? 'saiu' : 'saíram'} da página de planos.`, acao: 'Abrir o site, ver o valor novo e atualizar a comparação.', fonte: c.n, url: c.url });
      c.vistos = achou;
      delete c.faltas;
      delete c.faltasDias;
    } catch (e) {
      console.log(`- ${c.n}: não respondeu desta vez (${e.message})`);
    }
  }
}

/* ---------- tudo junto ---------- */
const noticias = await abre('noticias.js');
const concorrentes = await abre('concorrentes.js');
const antes = JSON.stringify(concorrentes.dados);

console.log('Notícias');
const responderam = await buscaNoticias(noticias);
console.log('Preços dos concorrentes');
await vigiaPrecos(concorrentes, noticias.dados.itens);

const d = noticias.dados;
const fixas = d.itens.filter((n) => n.fixo);
const doRobo = d.itens
  .filter((n) => !n.fixo && diasEntre(n.dt, hoje) <= DIAS_NA_LISTA)
  .sort((a, b) => b.dt.localeCompare(a.dt))
  .slice(0, MAXIMO);
d.itens = [...doRobo, ...fixas];
if (responderam) d.atualizado = hoje;
await noticias.grava(d);
if (JSON.stringify(concorrentes.dados) !== antes) await concorrentes.grava(concorrentes.dados);
console.log(`Pronto: ${doRobo.length} do robô e ${fixas.length} escritas à mão.`);
