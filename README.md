# EM — Ezequiel Marques | Desenvolvimento Web

Website institucional, portfólio, catálogo de serviços, planos comerciais, avaliações reais do Google e central inteligente de atendimento pelo WhatsApp desenvolvidos para **Ezequiel Marques — Desenvolvimento Web** (Porto Alegre – RS, atendimento para todo o Brasil).

---

## 1. Tecnologias Utilizadas

- **HTML5 semântico** (acessibilidade, hierarquia de títulos e SEO técnico).
- **CSS3 moderno modular** (variáveis CSS, Grid, Flexbox, Mobile First, glassmorphism moderado e `prefers-reduced-motion`).
- **JavaScript puro e modular (ES6 Modules)** — zero frameworks pesados ou assinaturas obrigatórias.
- **SVG otimizado** para logotipo `EM`, favicon, ícones e mockups responsivos.
- **JSON** para gerenciamento simples de projetos, serviços, planos e avaliações reais opcionais.
- **Compatibilidade total com hospedagem estática** (caminhos relativos compatíveis com subdiretórios do GitHub Pages e Cloudflare Pages).

---

## 2. Estrutura de Arquivos

```text
ezequiel-marques/
├── index.html
├── privacidade.html
├── termos.html
├── 404.html
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── .gitignore
├── README.md
├── assets/
│   ├── css/
│   │   ├── variables.css
│   │   ├── style.css
│   │   ├── components.css
│   │   ├── whatsapp.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── config.js
│   │   ├── main.js
│   │   ├── navigation.js
│   │   ├── animations.js
│   │   ├── bg-canvas.js
│   │   ├── portfolio.js
│   │   ├── reviews.js
│   │   ├── whatsapp.js
│   │   ├── whatsapp-chat.js
│   │   ├── whatsapp-messages.js
│   │   ├── quote-form.js
│   │   ├── validation.js
│   │   ├── analytics.js
│   │   └── consent.js
│   ├── img/
│   │   ├── logo/
│   │   ├── portfolio/
│   │   ├── mockups/
│   │   └── profile/
│   └── icons/
└── data/
    ├── projetos.json
    ├── servicos.json
    ├── planos.json
    └── avaliacoes.json
```

---

## 3. Como Executar Localmente (Servidor HTTP Local)

Como o projeto utiliza **ES Modules (`type="module"`)** e carregamento dinâmico de arquivos **JSON (`fetch`)**, os navegadores bloqueiam esse carregamento ao abrir o `index.html` diretamente via `file://`. Utilize um servidor HTTP local simples:

### Opção A — Python 3 (recomendado)
```bash
python -m http.server 8000
```
Acesse no navegador: `http://localhost:8000`

### Opção B — Node.js (`npx`)
```bash
npx serve .
```

### Opção C — VS Code Live Server
1. Instale a extensão **Live Server** no VS Code.
2. Clique com o botão direito em `index.html` e selecione **Open with Live Server**.

---

## 4. Como Editar Informações Comerciais

Todas as informações públicas ficam centralizadas em [`assets/js/config.js`](./assets/js/config.js):

- **Nome, cidade, domínio e e-mail comercial:** objeto `CONFIG.business`. Ao preencher `email`, ele passa a aparecer automaticamente na seção Contato e no Rodapé.
- **WhatsApp oficial:** objeto `CONFIG.whatsapp` (`number: "5551992582525"` e `displayNumber: "(51) 99258-2525"`). Alterando aqui, todos os botões, formulário e central interativa são atualizados automaticamente.
- **Redes sociais:** objeto `CONFIG.social` (`instagram` e `github`).
- **Valores comerciais:** `CONFIG.pricing.monthlyStartingPrice` (mantido como `null` para exibir todos os planos sob consulta no WhatsApp).
- **Google Analytics 4 / Tag Manager:** objeto `CONFIG.analytics` (desativado por padrão; quando `enabled: true` e `measurementId` preenchido, respeita o consentimento do visitante e nunca envia dados pessoais).

> **Segurança:** nunca salve senhas, tokens privados ou chaves secretas em `config.js`.

---

## 5. Como Cadastrar Projetos, Serviços e Planos

### Projetos do Portfólio (`data/projetos.json`)
Para adicionar, editar ou remover projetos sem alterar o HTML:
1. Salve as imagens desktop/mobile (preferencialmente `.webp`, `.avif` ou `.svg`) em `assets/img/portfolio/`.
2. Edite `data/projetos.json` seguindo o padrão:
   - `categoriaId`: use `"sites-institucionais"`, `"landing-pages"`, `"catalogos-digitais"` ou `"sistemas-web"` para funcionar com os filtros.
   - `demonstrativo`: defina `true` para projetos conceituais/demonstrativos e `false` somente para projetos reais concluídos.
   - `link`: informe uma URL `https://...` válida quando houver demonstração pública ou deixe `""`.

### Serviços (`data/servicos.json`)
Edite título, descrição, destaque e `mensagemWhatsapp` de cada card.

### Planos Comerciais (`data/planos.json`)
Edite benefícios, textos da tabela comparativa e mensagens do WhatsApp. Todos os planos são exibidos sob consulta no WhatsApp.

### Fotografia Profissional (Sobre Mim)
Substitua `./assets/img/profile/ezequiel-placeholder.svg` no `index.html` por sua foto profissional (ex.: `./assets/img/profile/ezequiel-marques.webp`).

---

## 6. Horário de Atendimento e Mensagens do WhatsApp

### Configurar horário comercial (`America/Sao_Paulo`)
Em `assets/js/config.js`, substitua `businessHours: null` por:

```js
businessHours: {
  days: [1, 2, 3, 4, 5], // 0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb
  start: "09:00",
  end: "18:00",
  openMessage: "Estamos dentro do horário de atendimento comercial.",
  closedMessage: "Você pode enviar sua mensagem normalmente. Responderei assim que possível."
}
```

Enquanto `businessHours` for `null`, o site exibe uma mensagem neutra de atendimento e **nunca exibe status "online" falso**.

### Personalizar mensagens automáticas
Todas as mensagens contextuais (Hero, serviços, portfólio, planos, orçamento e suporte) estão centralizadas em [`assets/js/whatsapp-messages.js`](./assets/js/whatsapp-messages.js).

---

## 7. Configuração do WhatsApp Business

As automações internas do WhatsApp são configuradas **diretamente no aplicativo WhatsApp Business** (e não no JavaScript do site). Nunca utilize bibliotecas não oficiais de automação do WhatsApp Web nem sistemas de disparo em massa.

### Passos recomendados no aplicativo WhatsApp Business
1. **Perfil comercial:** Ferramentas comerciais > Perfil comercial — cadastre nome **Ezequiel Marques — Desenvolvimento Web**, categoria *Design de sites / Serviços digitais*, descrição, localização (Porto Alegre – RS), horário e link do site.
2. **Mensagem de saudação:** configure uma mensagem de boas-vindas amigável para novos contatos.
3. **Mensagem de ausência:** ative fora do horário comercial informando que a solicitação foi recebida e será respondida em breve.
4. **Respostas rápidas (atalhos `/`):** crie atalhos como `/orcamento`, `/planos`, `/prazo`, `/portfolio` e `/suporte`.
5. **Catálogo de serviços:** cadastre os serviços principais (Site Institucional, Landing Page, Catálogo Digital, Plano Mensal) com descrição transparente.
6. **Etiquetas de organização (funil comercial):**
   - `Novo contato`
   - `Orçamento solicitado`
   - `Proposta enviada`
   - `Aguardando retorno`
   - `Projeto contratado`
   - `Em desenvolvimento`
   - `Projeto entregue`
   - `Suporte`
7. **Link curto comercial:** Ferramentas comerciais > Link curto — gere o link oficial para usar na bio do Instagram e materiais comerciais.

---

## 8. Integração com Avaliações Reais do Google

Por ética e conformidade com SEO/Google, o site **não utiliza scraping do Google Maps** e **não exibe avaliações fictícias**.

### Como obter o link oficial de avaliações no Google
1. Acesse seu **Perfil da Empresa no Google** (Google Business Profile) logado na conta administradora.
2. No painel do perfil na Busca do Google, clique em **Solicitar avaliações**.
3. Copie o link curto oficial (`https://g.page/r/.../review`) e cole em `GOOGLE_REVIEW_URL` em `assets/js/config.js`.
4. Copie o link público do seu perfil no Google Maps/Busca e cole em `GOOGLE_BUSINESS_URL`.

### Comparativo das alternativas suportadas

| Alternativa | Compatível com site estático? | Custos / Limitações |
|---|---|---|
| **Trustindex** (`"trustindex"`) | Sim | Plano gratuito exibe avaliações reais com limite de atualizações e marca discreta; recursos avançados e sincronização frequente exigem plano pago. |
| **Elfsight** (`"elfsight"`) | Sim | Plano gratuito possui limite mensal de visualizações do widget e selo da plataforma; maior tráfego exige assinatura paga. |
| **Cadastro manual autorizado** (`"manual"` + `data/avaliacoes.json`) | Sim (100% gratuito) | Requer atualizar manualmente o arquivo `data/avaliacoes.json` apenas com avaliações reais publicadas no Google, mantendo atribuição ao Google. |
| **Google Places API oficial** | Exige backend | Requer chave de API com faturamento ativo no Google Cloud (não pode ser exposta diretamente no frontend estático) e retorna no máximo 5 avaliações por padrão. |

### Como ativar em `assets/js/config.js`
- **Trustindex:** crie o widget gratuito em trustindex.io, copie o ID do loader e preencha `GOOGLE_REVIEWS_PROVIDER = "trustindex"` e `GOOGLE_REVIEWS_WIDGET_ID = "SEU_ID"`.
- **Elfsight:** crie o widget Google Reviews em elfsight.com, copie o ID do app e preencha `GOOGLE_REVIEWS_PROVIDER = "elfsight"` e `GOOGLE_REVIEWS_WIDGET_ID = "SEU_ID"`.
- **Manual (gratuito e sem scripts externos):** preencha `GOOGLE_REVIEWS_PROVIDER = "manual"` e adicione suas avaliações reais em `data/avaliacoes.json`.

---

## 9. Publicação no GitHub e GitHub Pages

> Antes de executar os comandos, confirme que seu usuário GitHub é **`ezequielmdev`** e que o repositório desejado se chama **`ezequiel-marques`**.

### Etapa 1 — Criar o repositório no GitHub
1. Acesse: `https://github.com/new`
2. Em **Repository name**, digite: `ezequiel-marques`
3. Escolha a visibilidade **Public** (necessária para GitHub Pages gratuito).
4. **Não marque** "Add a README file", ".gitignore" nem "License" — o projeto local já possui esses arquivos e isso evita conflitos no primeiro push.
5. Clique em **Create repository**.

### Etapa 2 — Configurar identidade Git (se for a primeira vez) e enviar os arquivos
```bash
git config --global user.name "Ezequiel Marques"
git config --global user.email "seu-email-do-github@exemplo.com"
```

Dentro da pasta do projeto, execute:
```bash
git init
git add .
git commit -m "Publicação inicial do site"
git branch -M main
git remote add origin https://github.com/ezequielmdev/ezequiel-marques.git
git push -u origin main
```

### Etapa 3 — Ativar GitHub Pages
1. No repositório no GitHub, acesse **Settings > Pages > Build and deployment**.
2. Em **Source**, selecione **Deploy from a branch**.
3. Em **Branch**, selecione `main` e pasta `/ (root)`.
4. Clique em **Save** e aguarde 1 a 3 minutos.
5. Endereço esperado: `https://ezequielmdev.github.io/ezequiel-marques/`
6. Caso ocorra erro, verifique a aba **Actions** do repositório para ler o log do deploy e confirme que `index.html` está na raiz.

### Etapa 4 — Publicar atualizações futuras
```bash
git add .
git commit -m "Atualização do site"
git push
```

---

## 10. Hospedagem Comercial Alternativa Gratuita — Cloudflare Pages

Os Termos de Serviço do GitHub Pages indicam que o serviço não se destina a hospedar aplicações comerciais de grande porte ou e-commerce, sendo ideal para portfólios e páginas informativas. Para uso comercial completo com CDN global rápida, HTTPS automático e cabeçalhos de segurança avançados (como CSP e HSTS), o **Cloudflare Pages** é uma excelente alternativa gratuita (dentro dos limites do plano Free).

### Como conectar o mesmo repositório ao Cloudflare Pages
1. Crie uma conta gratuita em `https://dash.cloudflare.com/`.
2. No menu lateral, acesse **Workers & Pages > Create > Pages > Connect to Git**.
3. Autorize o GitHub e selecione o repositório `ezequiel-marques`.
4. Em **Build settings**:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(deixe em branco)*
   - **Build output directory:** `/` (ou `.`)
5. Clique em **Save and Deploy**.
6. A cada `git push` na branch `main`, o Cloudflare Pages republica o site automaticamente.

---

## 11. Configuração de Domínio Próprio (`ezequielmarques.com.br`)

> **Atenção:** mesmo utilizando hospedagem gratuita (GitHub Pages ou Cloudflare Pages), o registro de um domínio próprio (`.com` ou `.com.br`) normalmente possui **custo anual** pago ao registrador (ex.: Registro.br, Cloudflare Registrar, Porkbun, Namecheap).

### Passo a passo resumido
1. **Registrar o domínio:** adquira `ezequielmarques.com.br` no registrador de sua preferência.
2. **Conectar à hospedagem:**
   - **No Cloudflare Pages:** acesse seu projeto > **Custom domains > Set up a custom domain** e siga exatamente os registros DNS informados no painel.
   - **No GitHub Pages:** acesse **Settings > Pages > Custom domain**, digite `ezequielmarques.com.br` e configure no seu registrador os registros DNS oficiais informados pela documentação do GitHub no momento da configuração.
3. **HTTPS:** aguarde a propagação DNS e ative **Enforce HTTPS** (GitHub) ou SSL **Full (strict)** (Cloudflare).
4. **Redirecionamento `www`:** configure o subdomínio `www.ezequielmarques.com.br` redirecionando permanentemente (301) para `https://ezequielmarques.com.br` (ou vice-versa, mantendo apenas uma versão principal).
5. **Atualizar SEO:** confira e atualize a URL base em `<link rel="canonical">` no `index.html`, no JSON-LD, no `robots.txt` e no `sitemap.xml`.
6. **Google Search Console:** cadastre a propriedade do domínio em `https://search.google.com/search-console`, verifique a propriedade via registro DNS TXT e envie o `sitemap.xml`.

---

## 12. Segurança, LGPD e Limitações da Arquitetura Estática

- **Proteções aplicadas:** uso de `textContent` (prevenção de XSS), validação de URLs e formulários, links externos com `rel="noopener noreferrer"`, zero credenciais privadas no código, minimização de coleta de dados e consentimento prévio para analytics opcional.
- **Limitações do GitHub Pages:** o GitHub Pages não permite configurar cabeçalhos HTTP personalizados de servidor (como `Content-Security-Policy` via header ou `Permissions-Policy`), não executa código backend (PHP/Node/Python) e todo o código em repositórios públicos é visível. Caso precise de headers de segurança customizados, utilize Cloudflare Pages com arquivo `_headers`.
- **Documentos legais:** `privacidade.html` e `termos.html` são modelos editáveis e devem ser revisados antes da operação comercial definitiva.

---

## 13. Possibilidades de Expansão Futura

A arquitetura modular (`config.js`, `analytics.js`, `whatsapp-messages.js`) facilita evoluções futuras, tais como:
- Integração com a **WhatsApp Business Platform oficial (Cloud API)**.
- Conexão com **CRM**, banco de dados e **backend seguro** para histórico de atendimentos e sistema de tickets.
- Painel administrativo autenticado no servidor.

> **Nota de transparência:** receber mensagens automaticamente, sincronizar conversas, operar chatbots reais dentro do WhatsApp ou gerenciar leads em CRM exige infraestrutura de servidor/API adicional e pode envolver custos mensais de hospedagem e mensageria da Meta.

---

## 14. Solução de Problemas Comuns

- **Serviços, Portfólio ou Planos não carregam ao abrir o arquivo direto no computador:** você abriu via `file://`. Execute um servidor HTTP local (`python -m http.server 8000`) e acesse `http://localhost:8000`.
- **Alterações não aparecem após `git push`:** aguarde 1 a 3 minutos pelo deploy e recarregue com limpeza de cache (`Ctrl + Shift + R`).
- **Erro 404 em assets no GitHub Pages:** verifique se todos os caminhos continuam relativos (`./assets/...` e `./data/...`), nunca começando com `/assets/...`.
- **Avaliações do Google não aparecem:** confirme que `GOOGLE_REVIEWS_PROVIDER` e `GOOGLE_REVIEWS_WIDGET_ID` (ou `data/avaliacoes.json` no modo `"manual"`) foram preenchidos em `assets/js/config.js`.
