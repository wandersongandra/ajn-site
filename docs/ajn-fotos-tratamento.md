# Fotos do site — tratamento e uso (revisão de dezembro de 2026)

Complementa `docs/ajn-acervo-fotografico.md`. Nenhuma foto nova foi criada ou gerada: o site passou a usar melhor as fotos reais que já estavam no repositório (`public/images/acervo-ajn/`) e que antes estavam sem uso.

## Como funciona

1. `src/data/fotos.json` lista as fotos reais usadas, com texto alternativo em português, ponto focal (desktop e celular) e, quando necessário, recorte.
2. `scripts/photo-prep.mjs` (integração Astro, roda em `astro dev`, `astro build` e `astro check`) gera cópias tratadas em `src/assets/fotos/` (pasta ignorada pelo git). Os originais não são alterados.
3. `src/components/Foto.astro` publica cada foto em AVIF e WebP com `srcset`, dimensões intrínsecas (sem deslocamento de layout) e `object-position` por breakpoint.
4. `src/utils/fotos.ts` define qual foto representa cada serviço (índice de serviços e páginas de detalhe).

## Tratamento aplicado (igual para todas)

- Correção da orientação EXIF.
- Recorte de marcas de data/endereço gravadas pela câmera (ex.: hidrante — a legenda trazia endereço de um cliente).
- Exposição aproximada de um valor médio comum (de −10% a +12%) e balanço de branco com ganho limitado a ±4% por canal.
- Saturação +3% e nitidez suave. Sem filtros de estilo, sem sobreposições e sem aumento de resolução.

## Para trocar ou acrescentar uma foto

1. Coloque o arquivo em `public/images/acervo-ajn/<pasta>/`.
2. Acrescente a entrada em `src/data/fotos.json` (alt, `focus`, `focusMobile`).
3. Associe a foto ao serviço em `src/utils/fotos.ts` ou use `<Foto>` na página.

## Pendências para a AJN

Veja a lista de fotos recomendadas no relatório do PR. Antes de publicar fotos de pessoas, confirmar autorização de uso de imagem (sobretudo clientes e terceiros).
