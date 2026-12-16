# Auditoria da loja demo — 15/12/2026

Pasta canônica no HD: `D:\modelos mercado irlnda\trabalho` (espelhada a partir de C: em 15/12/2026, 19:13).
Trabalho e validação: `C:\Users\josue\Documents\sabor-brasil-modelo` (servido em `http://127.0.0.1:8000`).

## Pedidos e situação

| # | Pedido | Situação | Evidência |
|---|---|---|---|
| 1 | Loja demo 100% fictícia, preços em Euro | Feito | `STORE.whatsapp +353 00 000 0000`, `eircode D02 X285`, `address Rua Modelo, 12 — Dublin 1`; faixa de aviso no topo; 12 produtos |
| 2 | Checkout WhatsApp (prévia + copiar, sem envio) | Feito | modal nativo abriu com título "Prévia do pedido", corpo 466 caracteres, botões "Voltar ao carrinho" e "Copiar mensagem"; nenhum link `wa.me` no DOM |
| 3 | Checkout pagamento simulado até `sucesso.html` | Feito | cartão fictício preenchido → `sucesso.html?pedido=SB-261215-907`, h1 "Pedido de demonstração confirmado", texto "PAGO", carrinho zerado, 1 pedido salvo |
| 4 | Admin demo (login `demo`, Kanban, simular pedido, cupom) | Feito | login ocultou a tela; 4 colunas; pedido pago apareceu em "Em separação"; botão "Simular novo pedido" criou mais um card |
| 5 | Paleta fundo `#D9D9D9`, verde `#1E7A4B`, amarelo `#F2B705` | Feito | `body` computado `rgb(217,217,217)`; `--accent #1E7A4B`; `--yellow #F2B705`; tema escuro forçado para a mesma paleta |
| 6 | Faixa de entrega verde com letras amarelas 13pt | Feito | `strong`/`span` 17,33px = 13,00pt, cor `rgb(242,183,5)`, fundo `rgb(15,87,51)` |
| 7 | Reduzir um pouco a faixa e engrossar a letra | Feito | altura 107px (antes ~119px), padding 14px 24px (mobile 10px 0), `strong` 700, `span` 600 |
| 8 | Imagens do usuário em `Nova pasta (18)` | Feito | 12 fotos locais em `assets/img/`, todas carregando (`naturalWidth > 0`, 0 quebradas) |
| 9 | P1/P2 de qualidade web (object-fit, dialog nativo, fontes locais, touch 44px, CLS, text-wrap) | Feito | `object-fit: contain` em mídia de produto/categoria; `<dialog>` + `::backdrop`; `assets/fonts/*.woff2` carregadas (Plus Jakarta Sans + IBM Plex Mono); `@media (pointer: coarse)` com `--target-size: 44px`; `PHOTO_SIZES` + `width/height` + `decoding="async"`; `text-wrap: balance/pretty` |
| 10 | `scroll.html` (vitrine em scroll) | Feito | título "Sabor Brasil — vitrine em scroll", 3 camadas, 0 overflow horizontal, link de volta |
| 11 | CTA "Ver horários de entrega" | Feito | clique abre o carrinho (`drawer is-open`, `aria-hidden=false`) |
| 12 | Relatórios na pasta `relatorio` | Feito (restaurado nesta auditoria) | `relatorio/README.md`, `relatorio-execucao.md`, `direcao-design.md`, `creditos-imagens.md` copiados de D: para C: |
| 13 | Imagem do hero (`assets/img/hero-banner.png`) | ✅ (resolvido nesta sessão) | `hero-banner.png` 1280×720, 192 KB, composição com 7 fotos reais dos produtos na paleta verde/amarelo; hero usa `.has-photo`, SVG escondido, legenda "Composição com fotos dos produtos" |
| 14 | Publicar no GitHub Pages | **Pendente (não autorizado)** | pasta não é repositório git (`fatal: not a git repository`) |

## Verificação no navegador (Chrome headless via CDP)

- Desktop 1440×1000: 12 produtos, 6 abas, 5 tiles de categoria, 3 itens na faixa + CTA, 17 imagens, 0 quebradas, 0 overflow horizontal.
- Mobile 390×844: 0 overflow horizontal, grid de produtos em 2 colunas (173px cada), faixa em 297px, CTA 48px de altura.
- Fontes: `document.fonts.check` verdadeiro para as duas famílias; 3 faces `loaded`.
- `node --check` nos 5 JS: OK (verificado na sessão anterior).
- Teste de pagamento exigiu os 3 campos do cartão preenchidos — comportamento esperado do app, não bug.

## Lacunas encontradas e corrigidas nesta auditoria

1. `relatorio/` existia só na cópia D: — copiado para o projeto ativo.
2. `assets/img/.gitkeep` existia só na cópia D: — copiado para o projeto ativo.

## Hero (resolvido em 15/12, 09:06)

- `banner12.avif` fornecido pelo usuário é um **template de banco de imagens** (textos placeholder em inglês "Logo Here"/"SUPER MARKET"/"Lorem ipsum...", data "20 MARCH | 8.00 AM" e marca d'água "Image Not Included") — não foi usado.
- Gerado `assets/img/hero-banner.png` (1280×720, 192 KB, PNG quantizado 256 cores) por composição com 7 fotos reais dos produtos na paleta verde/amarelo: coxinha (centro), guaraná, pão de queijo, arroz, picanha, leite condensado, farofa.
- `assets/app.js`: `alt` descritivo, `width/height` 1280×720, `decoding=async`, `fetchPriority=high`, legenda "Composição com fotos dos produtos". Backup da versão anterior em `_backups/assets_app_2026-12-15_09-05.bak.js`.
- Validado no Chrome (CDP, recarga sem cache): `has-photo=true`, foto 1280×720 exibida, SVG escondido, caixa 482×271, hero 391px, 0 imagens quebradas, 0 overflow (desktop e mobile 390px).

## Pendências reais

- **GitHub Pages**: autorizar a criação do repositório e o envio.

## Bandeiras do seletor de idioma em formato circular (15/12, 18:17)

- Origem: `C:\Users\josue\Downloads\Nova pasta (20)\brasil.png` (246×173) e `irlanda.png` (246×123), fornecidas pelo usuário.
- Gerados com ffmpeg (`scale` para quadrado + `geq` com máscara de alfa circular e borda suavizada): `assets/img/bandeira-brasil.png` (11 KB) e `assets/img/bandeira-irlanda.png` (2 KB), ambos 128×128 com transparência nos cantos.
- `index.html` → `#langSwitch`: os dois `<svg>` inline foram substituídos por `<img src="assets/img/bandeira-*.png" width="26" height="26" alt="" aria-hidden="true" decoding="async">`. O nome acessível continua vindo do `span.visually-hidden` de cada botão (o `img` é decorativo).
- `assets/styles.css`: `.lang-flag img` com `border-radius:50%`, `object-fit:cover` e anel neutro 1px; estado ativo com anel 2px `--accent`; inativo `opacity .85` + `saturate(.78)`; no bloco `@media (max-width: 640px)` a imagem fica 24×24 dentro do botão 34×32.
- Validação (Chrome headless/CDP, recarga sem cache): 2 bandeiras renderizadas com `naturalWidth 128` e `border-radius 50%` (26px no desktop, 24px no mobile); clique PT→EN→PT altera `<html lang>`, `aria-pressed`, `is-active` e o placeholder da busca ("Buscar picanha, feijão, pão de queijo" ↔ "Search picanha, beans, cheese bread"); a escolha persiste após recarregar (`sbm_lang`); `overflowX` 0 em 390px e 1440px; cabeçalho 113px (mobile) e 73px (desktop, inalterado); 0 erros de console, 0 exceções, 0 requisições falhas e ambos os PNGs com HTTP 200.
- Sem regressão nas demais páginas: o seletor de idioma existe apenas em `index.html`.

## Painel com menu lateral + mini PDV de balcão (15/12, 18:50)

Pedido do usuário: mover as opções do painel (Lançar entrada/saída, Início, Pedidos, Produtos, Categorias, Pagamentos, Banner e pop-up, Vendedores, Caixa, Clientes) para uma aba lateral, liberando espaço para um mini PDV de balcão com prévia de produto, leitura por pinpad, QR por produto e impressão de nota (Daruma) para pedidos do balcão, do site e da internet.

### 1. Menu lateral (`admin.html`)

- `nav.admin-tabs` (faixa horizontal) substituído por `aside.admin-sidebar` com `div.admin-side-head` ("Painel · Sabor Brasil · demo") + `nav#adminTabs` com `role="tablist" aria-orientation="vertical"`.
- 10 itens: **PDV balcão**, Início, Pedidos, Produtos, Categorias, Pagamentos, Banner e pop-up, Vendedores, Caixa, Clientes. Cada botão guarda `data-tab` e `data-icon`; os ícones (`icon()`, 16px) são injetados no `init()`.
- Conteúdo movido para `div.admin-content` à direita; `aside` e `div.admin-content` dentro de `div.admin-shell`.
- CSS (`assets/styles.css`): `.admin-shell` = grid `248px 1fr`; `.admin-sidebar` fixa (`position: sticky; top: 84px`); `.admin-tab` em coluna com `min-height: 42px`, ativo em `--accent` sobre `rgba(30,122,75,.12)`.
- Até 900px o menu vira **faixa horizontal rolável** (grid-auto-flow: column; overflow-x: auto), mantendo toques ≥44px.

### 2. Mini PDV de balcão (`section#panel-pdv`, primeiro item do menu)

- **Busca com prévia** (`#pdvSearch` + `#pdvSuggest`): digitar mostra foto (`assets/img/<art>.jpg`), nome, unidade e preço; Enter ou clique adiciona. `#pdvTiles` lista os 12 produtos como cartões clicáveis.
- **Carrinho** (`#pdvLines`): quantidade +/−, remover, subtotal e total (`formatEuro`). Botão "Limpar".
- **Fechamento** (`section.pdv-checkout`): formas de pagamento de `SB.getPayments().filter(enabled)` como chips (`aria-pressed`), nome completo, telefone, Eircode, endereço, tipo de entrega (balcão / motoboy Dublin / An Post), observação e botão **"Capturar localização para a rota"** (`navigator.geolocation`).
- **Finalizar** cria um pedido no formato de `simulateOrder` (`id: makeOrderId()`, `status: 'concluido'`, `channel: 'PDV balcão'`, itens, subtotal/entrega/total, `seller` do turno, `customer` com `lat/lng` quando capturados), salva em `sbm_orders`, registra o cliente em `sbm_customers` (sem duplicar por telefone) e abre a nota.

### 3. Leitura por pinpad e QR por produto

- **Pinpad**: interpretado como scanner HID que emula teclado. `#pdvReaderBtn` liga/desliga o leitor (`aria-pressed`); com ele ligado, o campo `#pdvScanInput` fica focado e captura a leitura até o Enter. Fallback global: quando o leitor está ligado e a aba é o PDV, teclas fora de um campo são acumuladas (janela de 80ms, mínimo 3 caracteres) e o Enter confirma.
- **Resolução do código**: aceita `SB-PROD-<id>`, `<id>`, nome exato ou busca parcial única; com vários resultados, joga o termo na busca e pede a escolha na prévia.
- **QR independente por produto**: código `SB-PROD-<id>`, gerado pelo motor próprio `assets/qr.js` (`SBQR`), sem rede/dependências.
- Botão **"QR"** em cada linha de `#productRows` abre a etiqueta do produto; botão **"Etiquetas QR"** (cabeçalho de Produtos) abre as 12 de uma vez; **"Imprimir etiquetas"** imprime em grade A4 de 3 colunas (`@page A4`, `break-inside: avoid`).

### 4. Nota para a Daruma

- Modal `#receiptModal` (`.modal-wide`): prévia em papel térmico de 80mm (`Courier New`), com **tamanho da letra** (Pequena/Média/Grande/Extra grande) que grava em `sbm_note_scale` e **QR do endereço** ligável/desligável (grava em `sbm_note_qr`).
- Conteúdo: loja, endereço/Eircode, pedido, data, canal, vendedor, **nome do cliente, telefone, endereço, Eircode**, tipo de entrega, observação, itens, subtotal, entrega, **TOTAL**, forma de pagamento e rodapé "Documento demonstrativo. Sem valor fiscal.".
- **QR para o motoboy**: `https://www.google.com/maps?q=<lat>,<lng>` quando há GPS capturado; senão `https://www.google.com/maps/search/?api=1&query=<endereço+eircode+Dublin>`. Legenda indica a origem (GPS ou endereço).
- **Impressão**: `ensurePrintPage()` injeta `@page` dinâmico (nota = `80mm auto`; etiquetas = `A4`); `print-receipt`/`print-labels` no `<body>` recortam o documento para o cupom; `afterprint` limpa o modo. O `printCoupon(id)` das listas de pedidos agora abre a mesma nota (vale para pedidos do balcão, do site e simulados).

### Verificação no navegador (Chrome headless/CDP)

- **Motor QR**: `assets/qr.js` comparado módulo a módulo com a lib de referência `qrcode` 1.5.4 (ECLevel.M) — `SB-PROD-1`, `SB-PROD-12`, `maps?q=<lat>,<lng>` e o `maps/search?api=1&query=...` real da nota: **diff = 0** em todos.
- **28/28** no fluxo do painel/PDV: sidebar (10 itens verticais, 10 ícones), PDV por padrão, 12 tiles com foto, formas de pagamento, prévia da busca (foto/nome/preço), item pela busca, leitor ligando, leitura `SB-PROD-3`, quantidade, troca de pagamento, nota abrindo ao finalizar com QR e dados do cliente, carrinho limpo, escala de letra persistindo, 12 etiquetas + 1 por linha, as 10 seções abrindo, **0 overflow** em 1440px e 390px, **0 erros de console**.
- **17/17** no caminho real de impressão (com `window.print` stubado): nota em modo `print-receipt` com QR no cupom e `@page 80mm`; etiquetas em `print-labels` com 12 QR e `@page A4`; painel e login ocultos na mídia print; cupom oculto na tela; `afterprint` limpa o modo.
- **Cliente e pedido**: finalizar o balcão grava `SB-…` com `channel: "PDV balcão"`, `status: "concluido"` e registra o cliente (testado: "Joao Teste/+353 87 123 4567").
- **Sem regressão**: `index.html` e `sucesso.html` em 1440px e 390px — 0 overflow, 0 erro de console (o único 404 é o `/favicon.ico` automático do `sucesso.html`, que não declara favicon; pré-existente e inofensivo).
- Imagens conferidas no navegador em 1440px e 390px (PDV, nota e etiquetas).

### Limites conhecidos

- Impressão ESC/POS crua (gaveta, corte, negrito nativo da Daruma) exigiria uma ponte local ou o driver do sistema; a demo usa `window.print()` com CSS térmico de 58/80mm.
- A localização depende da permissão do navegador; sem ela a nota cai no endereço informado.

### Pendência desta fatia

- **Publicar no GitHub Pages**: segue não autorizado (a pasta não é repositório git).

### Upload de imagem no banner e no pop-up + espelhamento para o HD

- **Upload além da URL**: os campos de imagem do banner e do pop-up ganharam o botão **"Enviar imagem do computador"** (input `file` oculto) e **"Remover imagem"**, sem tirar o campo de URL/caminho. A descrição logo abaixo do campo (`.upload-help`) mostra ao usuário os requisitos: **JPG/PNG/WebP/AVIF até 3 MB**, saída automática em **16:9 (1600×900)** e centro preservado no recorte.
- **Normalização no navegador** (`assets/admin.js`: `cropToDataUrl`/`normalizeImage`): lê o arquivo com `createObjectURL`, faz recorte *cover* 16:9 centralizado, desenha em `<canvas>` 1600×900 e exporta em WebP (qualidade 0,82; JPEG como fallback), reduzindo a qualidade se o data URL ficar grande. Tipo inválido ou arquivo acima de 3 MB são recusados com aviso claro; a prévia mostra o estado ("recortada e salva em 16:9").
- **Persistência**: a imagem vira data URL em `sbm_settings` (`banner.image` / `popup.image`). O salvamento trata `QuotaExceededError` com mensagem (usar imagem menor ou URL). O pop-up só exibe imagem quando `popup.image` existe; sem ela continua só texto.
- **Loja**: `.popup-image` mostra a imagem 16:9 no pop-up (`assets/app.js`); a prévia do card no painel também exibe a imagem.
- **Correção de layout (bug real encontrado na revisão visual)**: imagens com atributos `width`/`height` e `aspect-ratio` no CSS saíam **retrato**, porque o atributo `height` age como *presentational hint* (`height: 900px`) e vence o `aspect-ratio` quando nenhuma regra define `height`. Corrigido com `height: auto` em `.upload-preview img`, `.popup-preview-img` e `.popup-image`. O mesmo defeito existia nas **miniaturas do PDV** (`.pdv-tile img`), que apareciam com 122×198–631px — agora **122×122**.
- **Verificação**: **25/25** no fluxo de upload (estrutura/descrição visível, upload real 3000×1000 → 1600×900, recorte preservando o miolo por amostragem de pixel, recusa de formato e de arquivo > 3 MB, prévia 16:9 sem distorção, salvamento, loja usando a imagem no hero e no pop-up, 0 overflow em 1440/390) e **28/28** de novo no PDV após a correção das miniaturas; `node --check` nos 7 JS, HTML balanceado (sem ids duplicados) e CSS com 685/685 chaves.
- **Espelhamento C: → D:**: `D:\modelos mercado irlnda\trabalho` é a pasta canônica no HD. Espelhada com backup do que já existia em `_backups/` (padrão `nome_2026-12-15_19-13.bak.ext`): **15 novos, 18 atualizados, 5 idênticos, 0 removidos** e 18 backups. Conferência por SHA-256: **38/38 arquivos idênticos, 0 faltando, 0 divergentes**. Smoke da cópia servida em `:8001`: `index`, `admin` e `scroll` sem 404 nem erros; `sucesso.html` só com o `/favicon.ico` automático pré-existente.
- **Sem imagem de exemplo fixa**: a demo começa sem imagem de banner/pop-up; o usuário envia a sua (ou informa a URL).

### Lote 2 (15/12, 19:59) — vendedor com senha, estoque, imagem de produto, caixa por turno, cupom e cliente manual

Pedido do usuário: nova leva no painel — imagem por URL **e** upload no produto; estoque simples (quantidade por item); vendedor no PDV com senha de 4 dígitos; abertura/fechamento de caixa por turno com fundo; cadastro manual de cliente; cupom de desconto por produto/categoria, em % ou valor fixo.

#### 1. Produto: imagem (URL + upload) e estoque

- **Imagem**: além do campo de URL/caminho (`#prodImage`), o produto agora aceita **upload do computador** (`#prodImageFile` + botões "Enviar imagem do computador"/"Remover imagem", classe `.upload-row`). O upload normaliza para **quadrado 1200×1200** (WebP; JPEG como fallback), prévia quadrada em `#prodImagePreview` (`.upload-preview img` com `aspect-ratio: 1/1`, `max-width 260px`), recusa formato fora de JPG/PNG/WebP/AVIF e arquivo > 3 MB. Sem imagem própria, o produto continua usando a foto do catálogo (`product.art`).
- **Estoque simples** (`assets/config.js` + `assets/store.js`): `stockQty(product)` devolve `null` (sem controle), `0` (esgotado) ou a quantidade; `setStock`/`takeStock`/`canSell` completam a camada. Produto **sem número** vende sem limite; com número, para de vender ao chegar a **0**. O painel mostra o status (`2 em estoque` / `Esgotado` / `Sem controle`) e a miniatura por linha (`.admin-row-thumb`, `.admin-row-stock`), e o campo de quantidade salva direto (`data-stock-qty`).
- **Loja** (`assets/app.js`): `productArt(product)` prioriza `product.image`; `addToCart`/`changeQty` respeitam o limite (`toastStockLimit`); o botão vira **stepper** e fica **desabilitado** quando esgotado; ao finalizar, `SB.takeStock` baixa o estoque vendido.

#### 2. Vendedor com senha de 4 dígitos (PDV)

- `DEFAULT_SELLERS` ganhou `password`; `validateSellerPin` exige **exatamente 4 números** e recusa **1234** e **4321**; `addSeller` grava a senha; `checkSellerPin` compara no uso. O formulário de vendedor tem `#sellerPassword` (`maxlength=4`, `inputmode=numeric`).
- No PDV, a barra de vendedor (`#pdvSellerBar`) pede a senha **ao escolher/trocar** o vendedor (`#pdvSellerChange` → `#pdvPinBox`), **sem trocar de tela**, mantendo o carrinho montado. A senha também é exigida ao **abrir o caixa**.

#### 3. Caixa por turno (fundo, troca de turno)

- Novas funções em `store.js`: `getCashSessions`/`currentCashSession`/`openCashSession`/`closeCashSession`/`sessionSummary`; cada lançamento de caixa guarda `sessionId`.
- **Regra**: só há **um** caixa aberto; abrir exige **fundo de caixa + vendedor + senha**; **trocar de turno = fechar e abrir de novo** com novo fundo. O painel Caixa mostra o estado (`Caixa fechado` / `Caixa aberto · fundo € …`), o cartão do turno em andamento, o formulário de abertura/fechamento e o **histórico de turnos** (`.session-*`).
- **PDV exige caixa aberto**: `finalizePdv` recusa a venda sem turno aberto ou sem vendedor confirmado; a venda é lançada automaticamente como **entrada no caixa do turno** (`SB.addCashEntry`), com vendedor/turno no lançamento.

#### 4. Cupom de desconto (opcional)

- `store.js`: `addCoupon`/`getCoupons`/`removeCoupon`/`findCoupon`/`couponDiscount`/`couponScopeLabel`/`couponLabel`. Escopo `all | category | product`, tipo `percent | fixed`; código normalizado em maiúsculas, sem espaços; percentual ≤ 100%.
- **Painel**: aba **Cupons** com formulário (código, escopo, alvo condicional `#couponTargetField`, tipo, valor) e lista de cupons ativos.
- **Loja**: campo de cupom no drawer (`#couponInput`/`#couponApply`/`#couponClear`), linha de desconto (`#summaryDiscountRow`/`#summaryDiscount`) e total recalculado em `totals()`.
- **PDV**: campo de cupom próprio (`#pdvCoupon`…) e linha `#pdvDiscountLine`. O cupom é limpo após a venda; sem cupom, o pedido fecha pelo valor cheio.

#### 5. Cliente manual no painel

- `SB.addCustomer({name, phone, address})` cadastra cliente **sem** fazer login na loja (marca `manual: true`); exige nome e telefone com ≥ 8 dígitos; **recusa telefone duplicado**. Aba **Clientes** tem `#customerForm` e a lista.

#### 6. Bug real encontrado e corrigido

- `SB.addCustomer` estava **definido mas não exportado** no `return` do `store.js`, então o formulário "Cadastrar cliente" lançava `TypeError: SB.addCustomer is not a function`. Adicionado ao `return` (linha do bloco de exportação). Verificado por varredura automática de todas as funções definidas × exportadas (as demais ausências são helpers internos legítimos: `clone`, `sbEscape`, `savePayments`, `saveCashSessions`, `saveCoupons`, `couponBase`, `saveCustomers`).

#### Verificação no navegador (Chrome headless/CDP)

- **Lote 2: 22/22** — senha 1234/4321/não numérica recusadas e `2587` aceita (vendedor cadastrado); produto com imagem data URL + estoque 2 (miniatura + "2 em estoque"); produto esgotado marcado `is-out`; cupom percentual (todo o pedido) e de produto (valor fixo); campo alvo alternando por escopo; cliente manual cadastrado e telefone duplicado recusado; caixa abre (fundo € 50, vendedor) e fecha (contado € 60, `status: closed`); camada de estoque (2 ok, 3 não); **loja**: imagem enviada renderizada, quantidade limitada a 2, produto esgotado bloqueado, cupom aplicado (subtotal € 10,00, desconto € 1,00 e € 2,00 no cupom de produto), **0 erros de console**.
- **PDV: 30/30** (suíte atualizada para **11 abas** e com abertura de caixa + vendedor antes do fechamento).
- **Vitrine: 25/25** (upload de banner/pop-up seguem OK).
- **Smoke geral: 11/12** — o único "erro" é o `/favicon.ico` automático do `sucesso.html` (a página não declara favicon), **pré-existente e inofensivo**; `index.html` não tem o mesmo 404 porque declara `favicon.svg`.
- `node --check` nos 5 JS = OK; HTML balanceado (179 ids, sem duplicados); CSS com 731/731 chaves e **0 classes novas sem regra**.

#### Espelhamento C: → D:

- Sincronizados **7 arquivos** do lote 2 em `D:\modelos mercado irlnda\trabalho` (`admin.html`, `index.html`, `assets/admin.js`, `assets/app.js`, `assets/config.js`, `assets/store.js`, `assets/styles.css`), com backup do que já existia em `_backups/` (`nome_YYYY-MM-DD_HH-mm.bak.ext`) antes de sobrescrever.

#### Pendência desta fatia

- **Publicar no GitHub Pages**: segue não autorizado pelo usuário.

### Lote 3 (15/12, 20:10) — fonte Arial e texto preto (painel e loja)

Pedido do usuário: "quero que as fontes do painel seja arial e de cor preto bem preto para ficar bem destacado; na frente de loja também fonte arial preto" — com a ressalva "menos onde tiver fundo colorido tipo verde". Confirmado com o usuário: **tudo em Arial** (inclusive números/preços que antes eram monoespaçados; só a **nota térmica** segue em `Courier New`) e **texto principal `#000`, cinzas de apoio mantidos**.

- **Fonte** (`assets/styles.css`): `--font-ui` e `--font-mono` passaram de `'Plus Jakarta Sans'`/`'IBM Plex Mono'` para `Arial, Helvetica, sans-serif`. `assets/fonts/fonts.css` (os `@font-face` self-host) ficou **sem uso** — os `.woff2` deixam de ser baixados (as páginas continuam ligando o arquivo; inofensivo).
- **Cor** (`assets/styles.css`): `--ink` passou de `#1F2421` (preto esverdeado) para `#000000`, nos dois blocos `:root` (o normal e o de `prefers-color-scheme: dark`, que é um tema claro forçado). A legenda da foto do hero (`.hero-art figcaption`, sobre fundo branco translúcido) também foi para `#000000`.
- **Mantidos de propósito** (fundo colorido — regra "menos onde tiver fundo colorido"): os `color: #1F2421` sobre `var(--yellow)` (pílula do banner, `badge`, chips de passo "01 /Montar", `track-steps.is-current`, `checkout-steps.is-current`, botão do `cart-bar`) e `--accent-ink: #FFFFFF` sobre o verde `--accent`. `.cart-bar`/`result` usam `--ink` como **fundo** escuro com texto branco — seguem legíveis.
- **Cinzas de apoio mantidos**: `--ink-2` (#4C514D) e `--muted` (#6E736F) inalterados.
- **Vitrine em scroll** (`scroll.html`, `<style>` próprio): `'Plus Jakarta Sans'` e `'IBM Plex Mono'` → `Arial, Helvetica, sans-serif`; `--ink` → `#000000`. O tema (verde/creme, texto branco sobre `--green-dark`) foi preservado.

#### Verificação no navegador

- **Fontes: 17/17** — body/H1/preços/eyebrow/"mono"/inputs em Arial; texto principal `rgb(0, 0, 0)`; parágrafo e legenda de apoio seguem cinza (`rgb(76,81,77)` / `rgb(110,115,111)`); botão verde mantém texto branco (`rgb(255,255,255)` sobre `rgb(30,122,75)`); 0 erros de console.
- **Sem regressão**: vitrine **25/25**, PDV **30/30**, lote 2 **22/22**, smoke **11/12** (único erro = `/favicon.ico` do `sucesso.html`, pré-existente).

#### Espelhamento C: → D:

- Sincronizados **2 arquivos** (`assets/styles.css`, `scroll.html`), com backup em `_backups/` antes de sobrescrever.

#### Pendência desta fatia

- **Publicar no GitHub Pages**: segue não autorizado pelo usuário.

### Lote 4 (15/12, 21:30) — logo editável, histórico de compras, cartão fidelidade e legibilidade

Pedido do usuário (4 itens): (1) **logo** editável na aba Banner/pop-up, trocando a marca do topo com upload e critérios que **não quebrem o layout**; (2) **histórico de compras** por cliente na aba Clientes (para follow-up/fidelização); (3) **cartão fidelidade** configurável (nº de compras ao mesmo cliente para ganhar brinde + qual brinde); (4) **legibilidade** — menu esquerdo, "movimento por forma de pagamento" e dados do cliente nos pedidos em Arial preto (só nesses pontos; o resto mantém os cinzas de apoio). Decisões confirmadas com o usuário: cartão fidelidade em **painel + loja** e cinza→preto **só nos pontos citados**.

##### 1. Logo editável (aba Banner e pop-up)

- `assets/store.js`: `DEFAULT_SETTINGS.logo = { image: '' }`.
- `admin.html` (`panel-vitrine`): novo painel **"Logo da loja"** com `#logoForm` (campo `#logoImage` URL/upload), botões `[data-upload=logo]`/`[data-upload-clear=logo]`, arquivo `#logoImageFile` (JPG/PNG/WebP/AVIF), prévia `#logoImagePreview` e ajuda `#logoHint`.
- `assets/admin.js`: `IMAGE_KINDS.logo` (256×256, `fit: true`) — **encaixe "contain"** em fundo transparente, **sem cortar** nada. Novas funções `fitToDataUrl`/`normalizeImageFit` (escala centralizada, PNG → WebP se passar do limite) usadas só na logo; banner/pop-up/produto seguem no recorte *cover*. A prévia agora diz **"encaixada (sem corte)"** para a logo (antes dizia "recortada"). Ao salvar vazio, a mensagem é "Logo removida. A loja volta a usar a marca padrão".
- `index.html` (cabeçalho): a marca padrão foi envolvida em `#brandDefault` e foi adicionado `<img class="brand-logo" id="brandLogo" hidden>`. `assets/app.js` → `applyLogo()`: com imagem, mostra o `img` (com `onerror` que volta para a marca padrão); sem imagem, esconde o `img` e mostra `#brandDefault`.
- `assets/styles.css`: `.brand-logo` com **altura fixa** (34px; 28px no mobile) e `max-width: min(220px, 46vw)`, `object-fit: contain` — por isso o topo **nunca quebra**, qualquer que seja o formato enviado.

##### 2. Histórico de compras por cliente (aba Clientes)

- `assets/store.js`: `customerOrders(phone)` (casa por telefone, loja e balcão) e `loyaltyProgress(customer)`, ambos exportados.
- `assets/admin.js` → `renderCustomers`: cada `.customer-card` ganhou **"Histórico de compras"** (últimas 8 compras com data, id, nº de itens, total e status), o **total gasto**, a contagem de pedidos e um botão **"Follow-up no WhatsApp"** (`wa.me` com mensagem pronta citando o progresso da fidelidade). Novos estilos `.customer-history*`, `.customer-followup`.

##### 3. Cartão fidelidade (painel + loja)

- `assets/store.js`: `DEFAULT_SETTINGS.loyalty = { enabled: true, goal: 5, gift: '…' }`; `loyaltyProgress` conta compras por telefone e devolve `{enabled, goal, gift, count, shown, remaining, reached}` por **ciclos** (`count % goal`; ao fechar o ciclo, "brinde liberado").
- `admin.html`: nova aba **Fidelidade** (`data-tab=fidelidade`, ícone `star`) com `#panel-fidelidade` = formulário (`#loyaltyEnabled`, `#loyaltyGoal`, `#loyaltyGift`, `#loyaltyHint`, `#loyaltySummary`) + lista **"Progresso dos clientes"** (`#loyaltyList`).
- `assets/admin.js`: `renderLoyalty()` (ordena por progresso; mostra barra, `shown/goal`, total de compras, selo "Brinde liberado"/"Faltam N" e atalho WhatsApp) chamado no `render()`; salvar valida brinde obrigatório quando ligado.
- `index.html`/`assets/app.js`: na área **Minha conta** (cliente logado) aparece o `.loyalty-card` com barra, "N de M compras" e "Faltam N … / Brinde liberado!". Chaves i18n `loyalty*` em pt-BR e en-IE.
- `assets/styles.css`: `.loyalty-bar`, `.loyalty-card*`, `.loyalty-list/.loyalty-row/.loyalty-badge`.

##### 4. Legibilidade (Arial preto nos pontos citados)

- `assets/styles.css`: `.admin-side-title`/`.admin-side-sub` (menu esquerdo) e `.admin-tab` em `#000` e família `--font-ui` (Arial). `.dash-method-values`/`.dash-method-head span` maiores (13px/14px) e `#000`; `.dash-method-values b` `#000`. `.order-name`/`.order-phone`/`.order-meta` e os cards de cliente (`.customer-card header strong`, `.order-meta`, `.customer-orders`) em `#000`. Os cinzas de apoio (`--ink-2`, `--muted`) seguem nos demais pontos.

##### Verificação no navegador (Chrome headless/CDP)

- **Lote 4: 43/43** — aba Fidelidade abre e pré-carrega a config; lista mostra Maria `3/3` "Brinde liberado" e João `1/3` "Faltam 2"; brinde vazio recusado; salvar persiste; **Clientes**: Maria com 3 pedidos, 3 linhas de histórico, total gasto, follow-up `wa.me/353839998877` e barra 100% (João 1 pedido); menu esquerdo/movimento por pagamento/dados do cliente em `rgb(0,0,0)` e Arial; logo 600×200 → **256×256** (encaixe, centro opaco, prévia "encaixada (sem corte)") e salva; **loja** aplica o logo (marca padrão some, altura 34px/28px, 0 overflow em 1440 e 390) e mostra o cartão fidelidade do cliente logado ("Brinde liberado", "3 de 3", 3 pedidos); remover o logo volta à marca padrão; 0 erros de console relevantes.
- **Sem regressão**: fontes **17/17**, vitrine **25/25** (o texto da prévia do banner continua igual), PDV **30/30** (suíte atualizada para **12 abas/ícones** por causa da nova aba Fidelidade), lote 2 **22/22**, smoke **11/12** (único erro = `/favicon.ico` do `sucesso.html`, pré-existente).
- `node --check` nos 3 JS alterados = OK; HTML sem ids duplicados; CSS com 770/770 chaves.

##### Espelhamento C: → D:

- Sincronizados os arquivos do lote 4 em `D:\modelos mercado irlnda\trabalho` (com backup em `_backups/` antes de sobrescrever): `admin.html`, `index.html`, `assets/store.js`, `assets/admin.js`, `assets/app.js`, `assets/styles.css` e `relatorio/auditoria-2026-12-15.md`. Conferência por SHA-256 dos arquivos espelhados.

##### Pendência desta fatia

- **Publicar no GitHub Pages**: segue não autorizado pelo usuário.

### Lote 5 (15/12, 21:45) — etiquetas de preço 4×4 cm e controle de WhatsApp

Pedido do usuário (2 itens): (1) **etiquetas de preço** com a **descrição do produto + QR Code**, medindo **4×4 cm**, com **auto-ajuste na folha A4** por padrão e **opção de papel personalizado** (para outras impressoras); (2) **WhatsApp no painel**: ligar/desligar o envio do pedido pelo cliente, **campo editável do número** e **botão flutuante** no canto inferior direito da loja, com opção de **pulsar ou não**. Decisões confirmadas com o usuário: "papel personalizado" = **tamanho da folha** (mantém etiqueta 4×4 cm); o controle de WhatsApp liga/desliga o botão **"Finalizar no WhatsApp"**; botão flutuante **desligado por padrão**; novas opções dentro da aba **Banner/pop-up (Vitrine)**.

##### 1. Etiquetas de preço 4×4 cm (descrição + QR + preço)

- `admin.html` (`#labelModal`): texto de ajuda atualizado (cada etiqueta tem **4×4 cm**, colunas se ajustam sozinhas à folha) e nova **barra de papel** com `#labelPaper` (opções **A4 (210×297 mm)** e **Personalizado (mm)**) e `#labelCustomWrap` com `#labelPaperW`/`#labelPaperH` (largura × altura em mm, 40–1000).
- `assets/admin.js`: `labelCard()` reescrito — **nome** (até 2 linhas, cortado com `-webkit-line-clamp`), **QR** (`SBQR.svg`, viewBox, `SB-PROD-<id>`), **preço · unidade** e o **código** `SB-PROD-<id>`. O papel é guardado em `localStorage` (`sbm_label_paper`, `_w`, `_h`); `labelPaperSize()` devolve `'A4'` ou `'<W>mm <H>mm'`; `syncLabelPaperFields()` mostra/esconde os campos de mm; `bindLabelPaper()` liga os três controles; `printLabels()` chama `ensurePrintPage(labelPaperSize(), '5mm')`.
- `assets/styles.css`: `.label-card` com **largura/altura fixas de 40 mm** (`var(--label-size, 40mm)`, `box-sizing: border-box`), layout em coluna, `.label-qr svg` a **21 mm**, preço 8px e código 6px; `.label-stage` em `grid` `auto-fill` de 40 mm (na tela e na impressão). `#labelPrint` (e `#couponPrint`) agora ficam **ocultos na tela** e só aparecem no modo de impressão (`body.print-labels #labelPrint`).

##### 2. WhatsApp (checkout pelo cliente + número + botão flutuante)

- `assets/store.js`: `DEFAULT_SETTINGS.whatsapp = { enabled: true, number: '', floatEnabled: false, floatPulse: true }` (número vazio = abre o WhatsApp com a mensagem pronta para escolher o contato).
- `admin.html` (`panel-vitrine`): novo painel **"WhatsApp e pedidos"** com `#whatsappForm`: liga/desliga `#waEnabled`, campo `#waNumber` (formato internacional, espaços ignorados), `#waFloatEnabled` (mostrar botão flutuante), `#waFloatPulse` (pulsar) e ajuda `#whatsappHint`.
- `assets/admin.js`: `fillSettingsForms()` pré-carrega os campos de WhatsApp e o `submit` de `#whatsappForm` salva `settings.whatsapp` (guardando só dígitos e `+` no número).
- `assets/app.js`: `whatsappConfig()`, `whatsappNumber()` (usa `settings.whatsapp.number`, com `STORE.whatsappNumber` de reserva), `whatsappLink()`, `whatsappEnabled()` e `renderWhatsAppFloat()` (mostra/esconde o botão, define o `href` do `wa.me` e alterna `.is-pulsing`). `setMode()` passa a respeitar o liga/desliga: com o checkout desligado, esconde `#modeWhatsapp`, força o modo pagamento e troca a dica e o rótulo do botão. `renderChrome()` chama `renderWhatsAppFloat()` e o `init` abre no modo certo.
- `index.html`: novo `<a class="wa-float" id="waFloat" hidden>` com o ícone do WhatsApp (SVG inline) e `data-i18n-aria`.
- `assets/styles.css`: `.wa-float` fixo no canto **inferior direito** (56px, verde `#25D366`, `:hover`/`:focus-visible`), `.wa-float.is-pulsing` com `@keyframes waPulse`; no mobile sobe para não encostar na navegação fixa; respeita `prefers-reduced-motion`.
- **i18n** (pt-BR e en-IE): `checkoutHintPay`, `waFloatText` e `waFloatLabel`.

##### Verificação no navegador (Chrome headless/CDP)

- **Lote 5: 22/22** — etiqueta mede **151,2 px = 40 mm** (conteúdo cabe, sem transbordo; nome em 2 linhas; QR com `viewBox`; descrição + preço + código presentes); **A4 é o padrão**; "Etiquetas QR" gera **12** etiquetas (uma por produto); papel personalizado **100×150 mm** vira `@page size: 100mm 150mm` e voltar a A4 vira `size: A4`; `#labelPrint` fica `display:none` na tela; painel **WhatsApp** salva número (`+353 87 123 4567` → `+353871234567`) e botões; **loja**: botão flutuante aparece no canto inferior direito (`fixed`, 56px, pulsando `waPulse`) abrindo `wa.me/353871234567`, checkout WhatsApp visível/selecionado; desligar o botão flutuante o faz sumir; desligar o checkout esconde o modo WhatsApp e a dica/botão passam a falar só de pagamento simulado; restaurar o padrão do modelo volta tudo; 0 erros de console relevantes. Screenshots conferidos (etiqueta 4×4, loja desktop e mobile — o FAB não sobrepõe a barra do carrinho nem a navegação).
- **Sem regressão**: fontes **17/17**, vitrine **25/25**, PDV **30/30**, lote 2 **22/22**, lote 4 **43/43**, smoke **11/12** (único erro = `/favicon.ico` do `sucesso.html`, pré-existente). Observação: a primeira execução do PDV quebrou porque a suíte lê `#labelPreview .label-code`; a etiqueta redesenhada mantém esse código (`SB-PROD-<id>`), então a suíte voltou a 30/30.
- `node --check` nos 3 JS alterados = OK; HTML sem ids duplicados; CSS com 786/786 chaves; FFFD = 0 nos 6 arquivos.

##### Espelhamento C: → D:

- Sincronizados os arquivos do lote 5 em `D:\modelos mercado irlnda\trabalho` (com backup em `_backups/` antes de sobrescrever): `admin.html`, `index.html`, `assets/store.js`, `assets/admin.js`, `assets/app.js`, `assets/styles.css` e `relatorio/auditoria-2026-12-15.md`. Conferência por SHA-256 dos arquivos espelhados.

##### Pendência desta fatia

- **Publicar no GitHub Pages**: segue não autorizado pelo usuário.

### Lote 6 (15/12, 22:22) — sino de pedidos no topo do painel

Pedido do usuário (1 item): um **sino no topo do painel** que **pulsa quando chega pedido novo** e, ao clicar, **vai direto para a tela de pedidos**. Comportamento confirmado com o usuário: mostra um **selo com o número de pedidos não vistos**, pulsa até abrir a aba Pedidos; clicar **abre Pedidos**, **zera o contador** e para de pulsar; **volta a pulsar a cada pedido novo** (inclusive os que chegam com o painel aberto). O contador **sobrevive a recarregar** a página.

##### O que mudou

- `admin.html` (`.admin-bar-inner`): novo botão `#alertBell` (classe `.admin-alert`) com selo `#alertCount` (`hidden` quando 0) e `aria-live="polite"`, entre o título e o botão "Campainha".
- `assets/admin.js`:
  - novo estado `unseenCount` (persistido em `localStorage` `sbm_unseen`) e funções `saveUnseen()`, `updateAlertBell()` (selo, classe `is-pulsing`, atributo `data-alert` e rótulo acessível singular/plural), `noteNewOrder()` e `clearAlertBell()`.
  - `noteNewOrder()` é chamado nos 3 pontos de pedido novo: `simulateOrder()`, `receiveOrder()` (BroadcastChannel) e o listener de `storage` (pedido vindo de outra aba) — assim conta **1× só** mesmo quando os dois caminhos disparam (guardas de id já existentes).
  - `setTab('pedidos')` chama `clearAlertBell()`; clicar no sino chama `setTab('pedidos')`.
  - `init()` injeta o ícone (`icon('bell', 18)`), registra o clique e chama `updateAlertBell()`.
- `assets/styles.css`: `.admin-alert` (quadrado 38px com borda, `:hover` verde), `.admin-alert[data-alert="on"]` (borda amarela), `.admin-alert-count` (selo amarelo `var(--yellow)` no canto, texto preto), `.admin-alert.is-pulsing` com `@keyframes alertBellPulse` (anel amarelo, mesmo tom do `orderPulse`). No mobile (`pointer: coarse`) o sino vira alvo de toque de `--target-size` (44px). Respeita `prefers-reduced-motion` (a regra global zera a animação).

##### Verificação no navegador (Chrome headless/CDP)

- **Sino: 18/18** — existe no topo com o ícone injetado; sem pedido novo fica sem selo e sem pulsar (`data-alert="off"`, rótulo "Pedidos"); com 1 pedido: selo **"1"** e pulsa (**singular** "1 novo pedido"); com 2: **"2"** e plural; **clicar** abre a aba Pedidos e **limpa** o contador (deixa de pulsar); abrir Pedidos pela aba também limpa; o pedido novo **volta a pulsar**; o contador **sobrevive a recarregar**; um pedido que chega de **outra aba** (evento `storage`) conta como novo e o **mesmo pedido repetido não conta de novo**; com `prefers-reduced-motion: reduce` a animação fica em `0s`; **0 erros de console**.
- **Sem regressão**: fontes **17/17**, vitrine **25/25**, PDV **30/30**, lote 2 **22/22**, lote 4 **43/43**, lote 5 **22/22**, smoke (:8000) **4/4 páginas sem falha** (o único log de erro é o `/favicon.ico` pré-existente do `sucesso.html`).
- `node --check` nos 4 JS = OK; CSS com 795/795 chaves; HTML sem ids duplicados; FFFD = 0 nos 3 arquivos alterados. Screenshots conferidos (desktop com selo "2" e mobile em 2 linhas com o sino em destaque).

##### Espelhamento C: → D:

- Sincronizados `admin.html`, `assets/admin.js`, `assets/styles.css` e `relatorio/auditoria-2026-12-15.md` em `D:\modelos mercado irlnda\trabalho` (backup em `_backups/` antes). Conferência por SHA-256.

##### Pendência desta fatia

- **Publicar no GitHub Pages**: segue não autorizado pelo usuário.

### Lote 7 (15/12, 23:07) — crédito Miolix Studio no rodapé + publicação no GitHub Pages

Pedido do usuário (1 item): no **final da página, na parte inferior**, colocar o **ícone que está em `D:\agencia miolix studio\Nova pasta`** e abaixo escrever **"produzido por Miolix Studio"**, transformando o bloco em **link para `https://josue2016-del.github.io/miolix-studio/`**. Tamanho legível, mas discreto. Depois, **fazer hospedagem no GitHub** e enviar os links da frente de loja e do painel admin.

##### O que mudou

- `assets/img/miolix-studio.png` (**novo**): cópia literal de `D:\agencia miolix studio\Nova pasta\download.png` (480×160, 70.465 bytes, fundo transparente) — SHA-256 idêntico ao original.
- `index.html`: novo bloco `.miolix-credit` dentro do `<footer class="site-footer">`, depois de `.footer-inner` — um `<a>` com `target="_blank"` e `rel="noopener"`, `aria-label="Produzido por Miolix Studio"`, contendo o `<img>` (`width="120" height="40"`, `loading="lazy"`) dentro de um chip escuro e o texto com `data-i18n="footerCredit"`.
- `assets/styles.css`: `.miolix-credit` (coluna, centralizado, `margin-top: 28px` + `padding-top: 20px` + borda superior fina), `.miolix-credit-mark` (chip preto `#0B0B0B`, cantos 10px, logo com 40px de altura, transição de opacidade no hover), `.miolix-credit-text` (0,75rem / 12px, cor `--muted`), hover discreto no texto. Sem movimento extra — não há animação nova, então `prefers-reduced-motion` segue intacto.
- `assets/store.js`: chave `footerCredit` nos dois idiomas — pt-BR `produzido por Miolix Studio`, en-IE `made by Miolix Studio`.
- `.gitignore` (**novo**): exclui `_backups/`, `.DS_Store` e `Thumbs.db` do repositório.

##### Verificação no navegador (Chrome headless/CDP)

- ** crédito: 4/4** — bloco presente no rodapé; `href` exatamente `https://josue2016-del.github.io/miolix-studio/`, `target="_blank"`, texto dentro do link; imagem `assets/img/miolix-studio.png` **carregada** (480×160, `naturalWidth > 0`); chip com **144×52 px** no desktop e no mobile; texto com **12px** na cor cinza `--muted`.
- **i18n pelo caminho real** (clique na bandeira `#langSwitch`): pt-BR → "produzido por Miolix Studio"; en-IE → "made by Miolix Studio" com `<html lang="en-IE">`.
- **Sem regressão**: fontes **17/17**, vitrine **25/25**, PDV **30/30**, lote 2 **22/22**, lote 4 **43/43**, lote 5 **22/22**, sino **18/18** (total **177/177**), smoke (:8000) **4/4 páginas sem falha** (o único log de erro continua sendo o `/favicon.ico` pré-existente de `sucesso.html`).
- `node --check` em `store.js` = OK; CSS com **801/801** chaves; FFFD = 0 em `index.html`, `store.js` e `styles.css`. Screenshots conferidos e aprovados (`footer-desktop.png`, `footer-mobile.png`): chip escuro com o logo colorido legível e a legenda pequena abaixo, sem competir com o conteúdo da loja.
- Antes de publicar: varredura por caminhos absolutos (`src`/`href` começando com `/`) e por padrões de segredo (API key, token, bearer) — **nenhum resultado**.

##### Backups

- `_backups\index_2026-12-15_23-07.bak.html`, `store_2026-12-15_23-07.bak.js`, `styles_2026-12-15_23-07.bak.css` (cópia imediata antes das edições).

##### Espelhamento C: → D:\

- Sincronizados `index.html`, `assets/store.js`, `assets/styles.css`, o novo `assets/img/miolix-studio.png` e este relatório em `D:\modelos mercado irlnda\trabalho` (backup em `_backups/` antes). Conferência por SHA-256.

##### Publicação no GitHub (verificado)

- Repositório **`josue2016-del/sabor-brasil-modelo`** — público, branch `main`, commit `dca20b9` (SHA remoto = local). `.gitignore` exclui `_backups/`.
- **GitHub Pages ativo** (`build_type: legacy`, fonte `main:/`), status final **`built`**, HTTPS forçado.
- **Links pedidos pelo usuário:**
  - **Frente de loja:** https://josue2016-del.github.io/sabor-brasil-modelo/
  - **Painel do admin:** https://josue2016-del.github.io/sabor-brasil-modelo/admin.html
- Conferência HTTP: `index.html` **200** (18.257 bytes), `admin.html` **200** (47.083 bytes), `assets/img/miolix-studio.png` **200** (70.465 bytes, `image/png`), `assets/store.js` **200** (47.528 bytes).
- Conferência no navegador **já no domínio publicado**: loja com o crédito no rodapé (`href` correto, imagem 480×160 carregada, texto pt-BR) e painel com o sino e ícone SVG injetado; **0 erros de console** nas duas páginas. Não há paths absolutos, então o subdiretório do Pages funciona sem ajustes.
- Observação: o `sucesso.html` ainda registra o 404 pré-existente de `/favicon.ico` (já existia antes deste lote e não foi alterado).

##### Pendência desta fatia

- Nenhuma. Publicação concluída e links entregues.
