# Schaefer Yachts — novo site (HTML estático)

Proposta de novo site para a [Schaefer Yachts](https://www.schaeferyachts.com.br/).
HTML, CSS e JavaScript puros, sem build. A única biblioteca é o Embla Carousel (7 KB), baixado só quando o carrossel chega perto da tela, pronto para o Cloudflare Pages.

## Estrutura

```
.
├── index.html              Home
├── 404.html                Página "em construção" (Cloudflare usa sozinho)
├── modelos/
│   └── schaefer-26m/       Página interna de modelo (a primeira; serve de base para as outras)
├── novidades/              Blog: lista com filtro por categoria
│   └── schaefer-no-cannes-yachting-festival/  Matéria (serve de base para as outras)
├── assets/
│   ├── css/
│   │   ├── base.css        Cores, fontes, reset e utilitários
│   │   ├── components.css  Botões, cabeçalho, seletor de idioma, menu do celular
│   │   ├── sections.css    Seções da Home, parallax e responsivo
│   │   ├── modelo.css      Páginas internas de modelo
│   │   └── blog.css        Lista de novidades e matéria
│   ├── js/
│   │   ├── main.js         Idiomas, menu do celular, pausa do vídeo, parallax, carrossel
│   │   ├── modelo.js       Páginas de modelo: plantas e foto ampliada
│   │   ├── blog.js         Filtro por categoria e copiar link
│   │   └── vendor/         Embla Carousel 8.6.0 (MIT)
│   └── img/
│       ├── barcos/         Fotos dos barcos (WebP 800 e 1600, JPG de reserva) e recortes sem fundo (-recorte-)
│       ├── flags/          Bandeiras dos idiomas (SVG)
│       ├── icons/          Favicon
│       └── logo/           Logo oficial em PNG/WebP, branca (cabeçalho e rodapé) e azul
├── _headers                Cabeçalhos de segurança e cache do Cloudflare
├── robots.txt
├── sitemap.xml
└── site.webmanifest
```

## Rodar no computador

Qualquer servidor estático serve. Na pasta do projeto:

```bash
npx serve .
```

ou, com Python:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Os caminhos começam com `/`, então abrir o `index.html` direto pelo arquivo não carrega o CSS.

## Publicar no Cloudflare Pages

1. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Escolha o repositório `yachts`.
3. Framework preset: **None**. Build command: vazio. Build output directory: `/`.
4. **Save and Deploy**. Cada push na `main` publica de novo.

### Link de teste

O `wrangler.jsonc` tem o bloco `previews`: cada branch enviada ganha um link próprio, que o Google não indexa.
A branch `teste` fica sempre em <https://teste-yachts.misael-serafim95.workers.dev>.

Os arquivos listados no `.assetsignore` não vão para o site.

## Links de páginas que ainda não existem

Para não cair na 404, esses links ficam sem `href` e guardam o endereço em `data-em-breve="/modelos/..."`: mantêm o visual e o hover, mas o clique não faz nada. Ao criar a página, troque `data-em-breve` por `href` e apague `role` e `aria-disabled`.

## Fotos do banner e do rodapé

`schaefer-26m-banner-*` e `schaefer-600-rodape-amplo-*` são as fotos originais com mar e céu prolongados em volta, para a lancha ficar menor sem aparecer a borda da foto. O recorte (`-banner-recorte-`) tem a mesma moldura do banner: se trocar um, troque o outro.

## Cadastro do barco: textos com foto

As páginas de modelo usam os mesmos blocos para todos os barcos. No painel, os campos são:

| Bloco | Campo | Obrigatório | Sugestão |
| --- | --- | --- | --- |
| Apresentação | Frase | sim | até 80 caracteres |
| Apresentação | Texto | sim | até 300 caracteres |
| Destaques (lista, quantos quiser) | Foto | não | mínimo 1800 × 1200 px; vai até a borda da tela e o site corta pelo centro |
| Destaques | Descrição da foto | com foto | o que aparece na imagem |
| Destaques | Título | sim | até 24 caracteres |
| Destaques | Texto | sim | até 450 caracteres |

O lado da foto alterna pela ordem dos itens, então não existe campo de layout. Os botões da apresentação são fixos.
A linha que vem da borda da tela até a foto fica no `modelo.css` e vale para qualquer quantidade de itens, sem nada a cadastrar.

No Layout, a caneta desenha a planta que tiver `data-traco` com um SVG de traços (moldura 1192 × 400, contorno do casco primeiro). Sem esse arquivo, a planta aparece normal.

## Regras de design

- Nada arredondado, só os botões (pílula e círculo) e o card de contato (8px). O raio fica em `--r-btn` no `base.css`.
- Fontes: DM Sans (texto), Rajdhani (títulos), Michroma (marca nos títulos, parecida com a letra da logo), Great Vibes (frase manuscrita).
- Cores em variáveis no topo do `base.css`.

## Acessibilidade

- Link "Pular para o conteúdo", landmarks (`header`, `nav`, `main`, `footer`) e um único `h1`.
- Seletor de idioma e menu do celular com `aria-expanded`, Esc para fechar e setas no menu de idiomas.
- Vídeo de fundo só no computador (no celular o banner é uma foto, e o vídeo nem é baixado), sem som, com botão de pausa, e parado quando o sistema pede menos movimento.
- Parallax só roda com movimento permitido (`prefers-reduced-motion`).
- Foco visível em amarelo em todos os elementos clicáveis.

## SEO

- `title`, `description`, `canonical`, Open Graph e cartão do X.
- `hreflang` para Español, English e United States.
- Dados estruturados (`Organization` e `WebSite`) em JSON-LD.
- `robots.txt` e `sitemap.xml`.

## O que falta trocar antes de ir ao ar

- **Vídeo, foto do 26M e foto da V33 Patrol** (card Barcos Especiais): ainda vêm direto do Wix da Schaefer (`video.wixstatic.com` e `static.wixstatic.com`). Pedir os arquivos originais e colocar em `assets/video` e `assets/img/barcos`.
- **Nomes das fotos da galeria**: os textos alternativos descrevem a foto, sem o modelo. Quando a Schaefer confirmar qual barco é cada foto, vale pôr o nome do modelo no `alt`.
- **Recortes dos barcos**: a vitrine foi pensada com PNG sem fundo. Com o PNG, é só remover a classe `showcase__boat--photo` do `<figure>`.
- **Fotos do estaleiro**: a seção usa fotos de lanchas navegando; trocar por fotos da fábrica quando chegarem.
- **Novidades**: as 4 últimas foram colocadas à mão, com fotos e links do site atual (Wix). Trazer as fotos para `assets/img` e trocar os links quando as páginas dos posts existirem aqui.
- **Newsletter do rodapé**: falta o serviço que recebe os e-mails. Coloque o endereço no `action` do formulário no `index.html`; até lá, o site avisa que o cadastro não está ativo.
- **Selo ACOBAR**: `acobar-broker-branco.png` foi recortado de um print. Trocar pelo arquivo original.
- **Schaefer 26M**: fotos e plantas vêm do Wix. O site antigo diz "8 a 12 +3" pessoas nas especificações e "8 a 11" no texto; a página usa 8 a 12, confirmar com a Schaefer. Falta também o PDF do catálogo.
- **Páginas internas**: outros modelos, seminovos, barcos especiais, novidades e representantes caem na 404 até serem criadas.
- **Domínio**: `canonical`, `sitemap.xml` e `robots.txt` apontam para `www.schaeferyachts.com.br`.

## Versão dos arquivos (cache)

O `index.html` chama o CSS e o JS com `?v=` no fim. Ao mudar CSS ou JS, troque esse valor
(por exemplo, pelo hash do commit) para o navegador baixar a versão nova.
