# Golden Pro: site

Site da Golden Pro, importadora de eletrônicos: caixas de som, fones de ouvido, carregadores e power banks.

Endereço: https://vdvital.github.io/golden-pro-site/

É uma página estática, sem etapa de build. O GitHub Pages publica o que estiver na raiz do branch `main`.

## Arquivos

- `index.html`: a página inteira (textos, estilo e animações)
- `mapa.js`: contorno dos estados do mapa do Brasil
- `img/`: caixa de som, microfones, controle, ícone e a imagem que aparece ao compartilhar o link (`capa.jpg`)
  - Os arquivos que começam com `hd_` são pedaços em alta definição, usados quando a pessoa dá zoom na caixa. `full2.webp`, `grade2.webp` e `gabinete2.webp` são as versões grandes, para a abertura no computador e para telas muito nítidas.
- `img/p/`: power banks. Cada modelo tem uma foto por cor (`955-laranja.webp`) e a embalagem de frente e de costas (`955-caixa.webp` e `955-verso.webp`). Os arquivos que começam com `cena-` são da animação do celular.

A lista de power banks (código, capacidade, detalhes e cores) fica em `index.html`, na constante `POWER`.

## Ver no computador

Na pasta do site, rode `python3 -m http.server` e abra http://localhost:8000

## O que vem de fora

- three.js 0.155.0 (jsDelivr), usado só nos fones e no carregador em 3D
- Fontes Funnel Display e Funnel Sans (Google Fonts)
- Mapa do Brasil: svg-maps, licença CC BY 4.0

## Falta colocar

- WhatsApp de vendas
- Fotos dos fones de ouvido e dos carregadores, que hoje são ilustrações
