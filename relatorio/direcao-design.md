# Direção de design — Sabor Brasil Market (modelo demo)

Leitura: **loja-modelo demonstrativa para lojistas brasileiros na Irlanda**, com linguagem de mercearia de bairro bem editada, tipografia editorial sem serifa e CSS nativo, pensada para mobile-first e GitHub Pages.

## As cinco linhas (unslop)

- **Produto:** vitrine de produtos brasileiros com entrega na Irlanda, usada como argumento de venda do Miolix Studio.
- **Caracter:** exato, contido, com um toque quente — não "clean/modern/premium" genéricos.
- **Mundo:** balcão de mercadinho de bairro, papel kraft, luz de vitrine irlandesa, prateleira de açougue.
- **Momentos:** o banner com natureza morta de produtos e a grade de ilustrações de produto — único lugar com cor e material ricos.
- **Assinatura:** rótulos em mono com numeração de etapas (`01 /Montar`, `02 /Entrega`, `03 /Checkout`) e preços em `tabular-nums`; mesma ideia reaparece no recibo e no cupom.

## Tokens

| Papel | Valor claro | Valor escuro |
|---|---|---|
| Fundo | `#F5F7F4` | `#0D1712` |
| Superfície | `#FFFFFF` | `#15211B` |
| Tinta primária | `#14261F` | `#E9F0EA` |
| Tinta secundária | `#465A50` | `#C6D6CC` |
| Muted | `#71857B` | `#A3B8AB` |
| Linha | `#DCE4DC` | `#2A3A31` |
| Acento | `#0E6B4F` | `#4FB98B` |

- Tipografia: Plus Jakarta Sans (interface e títulos, peso 400–600) + IBM Plex Mono (preços, rótulos, metadados). Sem serifa, sem itálico, capitalização apenas em rótulos mono curtos.
- Espaçamento: múltiplos de 4 px; cards 16 px, página 24 px, seções 56–80 px.
- Raio: controles 8 px, cards 12 px, painéis/modais 16 px — uma escala só.
- Movimento: `160ms` para feedback de botão, `220ms` para overlays, `320ms` para gaveta, curvas `cubic-bezier(.23,1,.32,1)` e `cubic-bezier(.32,.72,0,1)`; sem loops, sem `transition: all`, sem animar largura/altura; `prefers-reduced-motion` zera movimentos.
- Ícones: um único conjunto de traço 1.6 px herdando `currentColor`; nenhum emoji na interface.
- Contraste: acento com texto branco ≈ 6,5:1 no tema claro; estados de foco com anel visível; campos com rótulo acima.

## O que foi evitado

Gradientes de marca, glow, blobs decorativos, texto em gradiente, cartões iguais em grade uniforme, emoji como ícone, eyebrow em toda seção, CTA duplicado com a mesma intenção e animação decorativa sem função.

## Passos aplicados

1. **Espaçamento** — ritmo único de 4 px, cards e linhas com alturas iguais.
2. **Color** — um acento, neutros com viés verde, sem cor nos "chrome" além do acento.
3. **Ícones** — traço único, alinhados em coluna com o texto.
4. **Texto** — frases curtas, sem exclamações, sem "AI-powered", sem dados inventados além dos fictícios declarados.
5. **Tipografia** — hierarquia por tamanho e cor, não por peso extremo.
6. **Layout** — hero assimétrico, faixa de entrega separada, grade de produtos com ritmo, seção "como funciona" fora do hero.
7. **Detalhes** — raio aninhado, foco visível, `:active` com escala sutil, estados vazios e de erro.
8. **Visuais** — ilustrações locais consistentes no lugar de fotos não autorizadas/indisponíveis.
9. **Movimento** — apenas feedback, entrada de gaveta/modal e progresso; respeito a reduced motion.
