# Auditoria da loja demo — 16/12/2026

Pasta de trabalho: `C:\Users\josue\Documents\sabor-brasil-modelo` (servida em `http://127.0.0.1:8000`).
Cópia canônica no HD: `D:\modelos mercado irlnda\trabalho` (espelhada com `Temp\opencode\mirror-to-d.ps1`).
Site publicado: https://josue2016-del.github.io/sabor-brasil-modelo/ · Painel: https://josue2016-del.github.io/sabor-brasil-modelo/admin.html

## Lote 8 (16/12, 14:56) — compartilhar produtos, SEO e redes sociais no rodapé

Pedido do usuário (3 itens): **(1)** botão de compartilhamento nos produtos da frente de loja, para as pessoas compartilharem já logadas nas redes; **(2)** script/SEO para o Google recomendar melhor (inclusive para o assistente da Meta); **(3)** Facebook e Instagram na parte inferior, opção que fica **vazia para preencher no painel**, e **no pop-up da frente de loja deixar só a logo**.

**Decisões confirmadas com o usuário antes de implementar:**
- **Só botões de compartilhar** (WhatsApp, Facebook, X, copiar link e compartilhamento nativo quando disponível). Não há captura de perfil nem login da Meta: isso exigiria App ID/Secret, tela de consentimento e revisão de privacidade. Os links abrem cada rede com o usuário já autenticado no navegador — é assim que o compartilhamento funciona, sem coletar dados dele.
- **SEO completo no endereço atual** (github.io), sem placeholder de domínio próprio.

### O que mudou

- `assets/config.js`: 4 ícones novos em `ICON_PATHS` — `share`, `facebook`, `instagram` e `x` (traço, coerentes com o resto do painel).
- `assets/app.js`:
  - `productUrl(p)` gera `?produto=<id>` (link público de cada produto).
  - cada card agora tem `data-product="<id>"` e uma fileira `.product-share` com: WhatsApp (`wa.me/?text=` com nome, preço e link), Facebook (`sharer.php?u=`), X (`twitter.com/intent/tweet`), **copiar link** (`copyText` + toast) e **compartilhar nativo** (`navigator.share`, só se suportado — no mobile é o caminho que alcança o Instagram).
  - `applySeo()`: com `?produto=<id>` troca `<title>`, `og:title/description/url/image/type=product`, Twitter Cards e canonical, injeta JSON-LD `Product` com `sku SB-PROD-<id>`, `offers` em EUR e disponibilidade, e destaca/rola até o card. Sem parâmetro, gera JSON-LD `ItemList` com os 12 produtos.
  - `renderSocial()` preenche os ícones do rodapé a partir de `sbm_settings.social`; ícone ausente fica oculto. Chamado no `init()` **e no `applyLanguage()`** (bug corrigido: sem isso os rótulos ficavam em pt-BR após trocar para inglês).
- `index.html`: `<head>` ganhou canonical, `robots`, `theme-color`, Open Graph (type/site_name/locale/title/description/url/image/image:alt), Twitter Cards e dois blocos JSON-LD (`#siteJsonLd` com Organization + WebSite; `#catalogJsonLd` preenchido pelo JS). Rodapé ganhou `#footerSocial` com os dois links (vazios e ocultos por padrão).
- `assets/store.js`: `DEFAULT_SETTINGS.social = { facebook:'', instagram:'' }` e chaves i18n `shareLabel/shareWhatsapp/shareFacebook/shareX/shareCopy/shareCopied/shareNative/footerFacebook/footerInstagram` em pt-BR e en-IE.
- `admin.html` / `assets/admin.js`: nova seção **"Redes sociais no rodapé"** na aba **Banner e pop-up** (`#socialForm`, `#socialFacebook`, `#socialInstagram`, `#socialHint`), com normalização de URL (aceita URL completa, `www.`, `facebook.com/...` ou `@usuário`). Campos repovoam ao recarregar. O pop-up da loja **não** recebeu links sociais — continua só com a logo, como pedido.
- `assets/styles.css`: `.product-share` (fileira discreta com rótulo e botões 28px, hover verde, focus visível), `.footer-social` (círculos 34px, 40px no mobile), e ajuste em `@media (max-width: 560px)` escondendo o rótulo e reduzindo os botões para 28px — necessário porque os cards são de 2 colunas no mobile (~156px úteis) e os 5 botões transbordavam dentro do card.
- `sitemap.xml` (**novo**): 3 URLs (raiz, `index.html`, `scroll.html`) com `lastmod`, `changefreq` e `priority`. `robots.txt` (**novo**): `Allow: /` e apontando para o sitemap.
- `.gitignore` já exclui `_backups/`; backups desta fatia em `_backups/*_2026-12-16_14-56.bak.*`.

### Verificação no navegador (Chrome headless/CDP)

- **Suíte nova `lote8-test.cjs`: 29/29** — cards com `data-product`, 5 botões de share (4 + nativo quando `navigator.share` existe), URLs codificadas com `?produto=<id>`, toast de cópia, canonical/OG, JSON-LD ItemList com 12 itens e Organization+WebSite, link direto com OG `product`/SKU/preço EUR/card destacado, rodapé oculto quando vazio, form do painel na aba `vitrine`, normalização e persistência das URLs, ícones injetados, **pop-up sem links sociais**, i18n EN (inclusive rodapé), 0 overflow em 1440/390, sitemap e robots com HTTP 200, 0 erros de console.
- **Bug real encontrado e corrigido durante o teste**: a fileira de share transbordava dentro do card no mobile (`scrollWidth 258` vs `clientWidth 156`); após o ajuste, `156/156`, com os 5 botões visíveis no print. Também corrigido o i18n do rodapé em `applyLanguage()`.
- **Sem regressão** (suítes rodadas isoladas, para não compartilhar `localStorage`): fontes **17/17**, vitrine **25/25**, PDV **30/30**, lote 2 **22/22**, lote 4 **43/43**, lote 5 **22/22**, sino **18/18** — total **177/177** —, smoke **4/4 páginas** (o único log de erro segue sendo o `/favicon.ico` pré-existente de `sucesso.html`) e suíte nova **29/29**.
- `node --check` 4/4; CSS 817/817 chaves; FFFD=0 nos 7 arquivos alterados; HTML sem ids duplicados (index 106, admin 208); JSON-LD estático e sitemap XML válidos.
- Screenshots conferidos: `lote8-card.png` (desktop), `lote8-card-mobile.png` (5 botões completos) e `lote8-footer.png` (Facebook/Instagram acima do crédito Miolix, discreto).

### Publicação

- Os arquivos desta fatia foram enviados ao repo `josue2016-del/sabor-brasil-modelo` (`main`, commit `6953eac` com SHA remoto = local); o GitHub Pages terminou em `built` e republica automaticamente. A **mesma suíte de 29 checks foi rodada contra o domínio publicado** (com cache do navegador desabilitado, para não servir o `app.js` antigo): **29/29**, incluindo share, JSON-LD, link direto `?produto=`, rodapé e sitemap/robots no ar.

### Pendência desta fatia

- Nenhuma do pedido. Opcional (pré-existente): adicionar `<link rel="icon">` em `sucesso.html` para eliminar o 404 inofensivo de `/favicon.ico`.

## Lote 9 (16/12, 15:20) — busca de endereço no checkout (sem chave de API)

Pedido do usuário: ler as docs do **Google Place Autocomplete Data** e **Address Validation** e ver se dava para aplicar no cadastro do cliente onde ele informa o endereço de entrega; se possível, implementar.

### Viabilidade (antes de escrever código)

- Li as duas páginas. **Tecnicamente é possível**, mas as duas APIs exigem **chave do Google Maps JavaScript + projeto Google Cloud com fatura ativa** (Places API e Address Validation habilitadas). Num site estático no GitHub Pages a chave fica no bundle, e a loja é 100% fictícia — além disso, o usuário está na EEA, onde valem os termos específicos do Google Maps desde 08/07/2025. Perguntado, o usuário escolheu **alternativa gratuita sem chave**, só no **checkout da frente de loja**.
- Li também a **política do Nominatim** (https://operations.osmfoundation.org/policies/nominatim/) e a referência da API de busca. A política **proíbe explicitamente autocomplete no cliente**: *"Auto-complete search — This is not yet supported by Nominatim and you must not implement such a service on the client side using the API."* O que ela permite é busca **disparada diretamente pelo usuário**, com **no máximo 1 requisição/segundo**, **atribuição visível** e **cache**. Perguntado de novo, o usuário escolheu o **botão "Buscar endereço"**.
- **Não há equivalente gratuito ao Address Validation**: o botão só faz consulta de endereço; a validação/correção de componentes continua manual, com conferência do cliente.

### O que mudou

- `index.html`: no checkout do carrinho, após o par Eircode/Endereço, novo bloco `#addressLookup` com o botão `#addressLookupBtn` (`data-i18n`), dica `#addressLookupHint`, lista `#addressResults` e atribuição `#addressAttrib` (link para `https://www.openstreetmap.org/copyright`, ODbL). Tudo oculto até a consulta.
- `assets/app.js`: `lookupAddress()` (consulta ao endpoint `https://nominatim.openstreetmap.org/search` com `format=jsonv2`, `q`, `addressdetails=1`, `limit=3`, `accept-language=en`, `countrycodes=ie`, `layer=address`), `fillAddress()` (preenche `custAddress` e `custEircode` com o `postcode` do resultado), `addressHint()` e `clearAddressResults()`. **Respeito à política**: só consulta no clique (nunca ao digitar), **throttle de 1s entre requisições**, cache em memória por consulta, `AbortController` para cancelar a anterior, e atribuição exibida junto com os resultados. Erros de rede caem na dica "digite manualmente", sem quebrar o checkout. `applyLanguage()` limpa resultados/dica e o `bind()` liga o botão e a escolha de um resultado.
- `assets/store.js`: 8 chaves i18n em pt-BR e en-IE (`addressLookupBtn/Empty/Busy/Wait/None/Error/Found/Filled`).
- `assets/styles.css`: `.address-lookup`, `.address-results`, `.address-result` (hover/focus verde) e `.address-attrib` discreta. Sem animações novas (nada a fazer com `prefers-reduced-motion`).
- Backups em `_backups/*_2026-12-16_15-20.bak.*`.

### Verificação no navegador (Chrome headless/CDP, consulta real ao Nominatim)

- **Suíte `address-test.cjs`: 12/12** — botão presente com rótulo pt-BR; resultados e atribuição ocultos no início; endereço curto recusado com dica; consulta real a "Grafton Street, Dublin" retornou **3 resultados**; atribuição OpenStreetMap visível; dica de escolha e botão reabilitado; selecionar um resultado preencheu endereço (`Grafton Street, Dublin, D02 F798`) e Eircode (`D02 F798`); resultados/atribuição fecham após a escolha; **limite de 1 requisição/segundo** aplicado; i18n EN ("Look up address"); **0 erros de console**.
- CORS confirmado (`Access-Control-Allow-Origin: *`) e endpoint HTTP 200. Print `address-desktop.png` conferido: botão, três opções e atribuição legíveis dentro do drawer. A mesma suíte de 12 checks também passou **12/12 contra o domínio publicado** (`https://josue2016-del.github.io/sabor-brasil-modelo/`, com cache desabilitado no CDP) depois que o Pages terminou em `built` — ou seja, a consulta ao Nominatim funciona também do GitHub Pages.
- **Sem regressão** (estado `sbm_*` limpo entre suítes via `clear-state.cjs`): fontes 17/17, vitrine 25/25, PDV 30/30, lote 2 22/22, lote 4 43/43, lote 5 22/22, sino 18/18, lote 8 29/29 — **206/206** — e smoke 4/4 (só o `/favicon.ico` pré-existente em `sucesso.html`).
- `node --check` 2/2; CSS 825/825 chaves; FFFD=0 nos 4 arquivos alterados.

### Limites e pendências

- Isto **não é validação de endereço**: o cliente precisa conferir o que foi preenchido. A validação do Google continua disponível apenas com chave e fatura.
- O serviço é o **Nominatim público da OSMF**: a política pode mudar sem aviso e o limite de 1 req/s é por aplicação. Para volume maior, o próprio documento recomenda hospedar uma instância própria ou usar provedor comercial.
