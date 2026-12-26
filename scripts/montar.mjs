/*
 * Separa numa pasta só o que vai para o ar e completa o index.html.
 * Uso: node scripts/montar.mjs _site https://endereco-do-site
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const [saida = '_site', endereco = ''] = process.argv.slice(2);
const VAI = ['index.html', 'config.js', 'manifest.webmanifest', 'css', 'dados', 'fontes', 'img', 'js'];

await rm(saida, { recursive: true, force: true });
await mkdir(saida, { recursive: true });
for (const nome of VAI) await cp(nome, `${saida}/${nome}`, { recursive: true });

/* a página só carrega o que é dela, e só conversa com o Supabase */
const regra = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "connect-src 'self' https://*.supabase.co",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

const versao = Date.now().toString(36);
let html = await readFile(`${saida}/index.html`, 'utf8');
html = html
  .replace(/<meta charset="utf-8"\s*\/?>/, (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${regra}" />`)
  .replace(/(href|src)="((?:css|js|dados)\/[\w-]+\.(?:css|js)|config\.js)"/g, `$1="$2?v=${versao}"`);
if (endereco) html = html.replace('content="img/capa.jpg"', `content="${endereco.replace(/\/+$/, '')}/img/capa.jpg"`);
await writeFile(`${saida}/index.html`, html);
console.log(`Site montado em ${saida}${endereco ? ', para ' + endereco : ''}`);
