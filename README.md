# Sistema da JS

Painel de gestão da JS Assessoria Contábil: página de acesso, oportunidades, contratos, caixa, prazos, notas e central de notícias do mercado. Tem tema branco e escuro e funciona no celular e no computador.

As notícias e os preços dos concorrentes são reais. **Os clientes e os valores do escritório são de exemplo.**

## Pôr no ar

1. No GitHub, crie um repositório **público** e vazio, por exemplo `sistema-js`. No plano gratuito, o endereço do site só funciona em repositório público.
2. Na página do repositório, clique em **uploading an existing file** e arraste **tudo o que está dentro desta pasta**. Confira se a pasta `.github` foi junto, porque é ela que publica o site e busca as notícias. Aperte **Commit changes**.
3. Abra **Settings**, depois **Pages**. Em **Source**, escolha **GitHub Actions**.
4. Abra **Actions**, entre em **Publicar o sistema** e aperte **Run workflow**. Em um ou dois minutos o endereço aparece ali, no formato `https://SEU-USUARIO.github.io/sistema-js/`.

Depois disso, cada arquivo que você mudar no GitHub vai para o ar sozinho.

Se o passo 2 mostrar o aviso "Falta um passo" em Actions, está certo: o site só publica depois do passo 3.

O sistema também funciona dentro de uma pasta de um repositório que já está no ar. Nesse caso, só a busca diária de notícias fica parada, porque o GitHub lê a pasta `.github` apenas na raiz do repositório.

No celular, abra o endereço no navegador e escolha **Adicionar à tela de início**. O sistema abre como aplicativo, com o ícone da JS.

## Personalizar a página de acesso

Tudo fica em `config.js`: o nome da saudação, a frase embaixo do logo e a foto.

Para usar uma foto, coloque o arquivo em `img` e escreva o caminho dele, por exemplo `foto: 'img/jessica.jpg'`.

## Notícias

Todo dia, por volta das 6h, o robô de `scripts/noticias.mjs` lê as listas de notícias dos sites em `FONTES`, fica com o que interessa a um escritório de contabilidade e publica. Ele guarda título, data e link. O texto continua no site de origem.

| O que mudar | Onde |
| --- | --- |
| Escrever uma notícia com resumo, o que fazer e mensagem para o cliente | `dados/noticias.js`, com `"fixo": true` |
| Acompanhar outro site | `FONTES`, em `scripts/noticias.mjs` |
| Mudar o preço ou a pergunta de um concorrente | `dados/concorrentes.js` |

O preço dos concorrentes não muda sozinho. O robô olha a página de cada um e, quando um valor some de lá por dois dias, cria a notícia "mexeu nos preços do site" para alguém conferir.

Para ver o que ele encontrou, abra a última execução em **Actions**, na etapa **Buscar as notícias do dia**. Se um site não responder ou não permitir visita de robô, isso aparece ali, e os outros seguem normalmente.

## Ligar o login de verdade

Sem isso, a página de acesso é uma demonstração: ela não confere a senha. Para ligar:

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **Authentication**, **URL Configuration**, coloque o endereço do site em **Site URL** e também em **Redirect URLs**.
3. Nas opções de login de **Authentication**, desligue a permissão para novos cadastros (**Allow new users to sign up**). Assim só entra quem você criar.
4. Em **Authentication**, **Users**, clique em **Add user** e crie o acesso dela. Peça para ela mesma digitar a senha.
5. Clique em **Connect**, no topo do projeto, e copie a URL e a chave pública (`sb_publishable_...`) para `config.js`.

A chave secreta (`sb_secret_...` ou `service_role`) nunca pode entrar neste repositório.

O convite por e-mail e o "Esqueci a senha" já estão prontos na página. O e-mail gratuito do Supabase, porém, só entrega para quem é membro da sua organização lá dentro. Para outros endereços, ligue um serviço de envio (SMTP) no projeto. No plano gratuito, o projeto também entra em pausa depois de uma semana com pouco uso.

## Antes de usar com clientes de verdade

O login fecha a porta, mas os dados de exemplo ficam em `js/exemplo.js`, que qualquer pessoa consegue abrir num repositório público. **Não troque esses nomes por clientes reais.** Dado de cliente precisa ficar no banco, com regra de acesso por usuário, e o sistema passa a ler de lá.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `index.html`, `css`, `js` | o sistema |
| `config.js` | nome, frase, foto e login |
| `dados` | notícias e concorrentes |
| `img`, `fontes` | ícones, capa do link e letras |
| `scripts` | o robô de notícias e a montagem do site |
| `.github/workflows` | a publicação automática |

Letras: Inter e Cormorant Garamond, as duas com licença aberta (SIL OFL).
