# Estudo: como as referências ligam imagem e rolagem (código)

18/12/2026. Lido no código publicado de cada site.

## Terminal (terminal-industries.com), a referência principal

- **Rolagem:** Lenis 1.3.1 com as opções padrão (`lerp 0.1`, roda suavizada, toque nativo) sobre a página inteira, mais GSAP 3.13 com ScrollTrigger.
- **Sequência:** componente `VideoSequenceScroll`.
  - O trecho tem `300svh` (`.content-sizer`): são só **2 telas de rolagem** para a sequência toda.
  - O fundo fica preso com `position: sticky; height: 100vh`.
  - Um ScrollTrigger (`start: "top top"`, `end: "bottom bottom"`) entrega o `progress` cru (0 a 1).
- **Quadros:**
  - Desktop: `hero_anim_desktop_60_{index}.webp`, **410 quadros a 60 fps**.
  - Celular: um render próprio, `hero_anim_mobile_60_{index}.webp` com 409 quadros. Não é recorte do desktop.
- **Desenho:**
  - `indice = floor(progress × (N − 1))`.
  - Desenha no canvas (cover, centralizado) **só quando o índice muda**.
  - Não mistura quadros e não tem suavização própria: a suavidade vem do Lenis, da taxa de 60 fps e de quantos quadros cabem em cada tela (~200).
- **Carga:** um worker baixa os quadros como blob, primeiro o quadro 0 e depois em lotes de 8 a cada 50 ms.
- **Saída:** ao fim do trecho, o fundo desce `yPercent 0 → 50` com scrub, um parallax leve enquanto a seção seguinte sobe.
- **Texto:** dividido em letras e aceso pelo mesmo `progress`.

## Mont-Fort

- Lenis 1.1 e GSAP 3.15.
- A cena (nuvens, montanha) é Three.js em tempo real num canvas.

## Dala

- **Rolagem:** suave e própria, `ease 0.075 × delta` por quadro.
- **Cena:** WebGL com partículas simuladas na GPU.
  - As posições passam de uma forma a outra por `u_progress`, com **mola e atrito por partícula**.
  - O mouse empurra as partículas.
  - Por isso a cena acomoda e responde, em vez de só tocar.

## Oryzo

- Three.js em tempo real (canvas fixo atrás da página), animações Rive e geometrias em buffers.

## Wonderful

- Vídeo em loop no fundo, sem ligação com a rolagem.

## O que estava errado no nosso

1. **Só o vídeo era suavizado.** A página rolava seca e o vídeo vinha atrás com outro ritmo, por isso parecia "plotado atrás".
2. **O vídeo estava a 12 fps:** um quadro sim, um não, de 24 fps.
3. **O trecho era longo demais:** 5,5 telas para 20 s. Pouca mudança por rolagem e saltos entre quadros.
4. **A inclinação do vídeo com o mouse** soltava a imagem da página. Nas referências, quem reage ao mouse são as partículas.

## O que fazemos

- Lenis na página inteira, com o vídeo lendo a rolagem já suave e sem suavização própria.
- Todos os 484 quadros, com mistura entre vizinhos para compensar os 24 fps.
- Trecho de umas 3,5 telas.
- Vídeo parado no lugar: o mouse fica com as partículas.

## Mont-Fort: barra e cursor (código)

### Cursor (`components/Cursor.ts`)

- **Forma:** um `div` fixo de 52 × 52 (`top/left: -26px`) com um círculo de borda 1,5 px e dois pontos de 3 px.
- **Movimento:**
  - Segue o mouse por `lerp(mouse, dt × 5)`.
  - Gira `dx` graus, onde dx é o deslocamento horizontal do quadro.
  - Escala `1 + min(0,3; velocidade × 0,007)`.
- **Estados:**
  - `clickable`, em links e botões: o círculo fica com opacidade 0,2 e escala 1,15, e os pontos entram 12 px.
  - `down`: escala 0,95.
  - Tema escuro: branco. Tema claro: a cor da marca.
- **Toque:** `@media (hover: none)` esconde o cursor.

### Barra (`Header`)

- **Rolagem:**
  - Abaixo de 20 px fica no estado de topo.
  - Descendo, recebe a classe `fade` e some com `opacity .4s linear`.
  - Subindo, volta sobre o painel branco (`nav::before`, que demora 0,3 s, com 0,4 s de atraso) e some sozinha depois de 1,5 s se o mouse não estiver nela.
- **Sublinhado:** um elemento só (`.navbar`, 2 px), movido com GSAP: `x` e `scaleX` até o link sob o mouse, em `0,6 s power2.out`. Na saída do mouse, volta ao link ativo.
- **Botão Menu:**
  - O texto rola no hover: dois `span`, um sobe 100%.
  - O ícone tem 4 pontos de 4 px, dois visíveis. Com o menu aberto, os outros dois vão para cima e para baixo e formam um losango (0,6 s, `cubic-bezier(.32,.94,.6,1)`).
- **Menu aberto:** tela clara inteira, com os links grandes em caixa alta. O ativo fica escuro com um traço fino embaixo e os outros, claros.

## Passagem do Terminal para o branco (gravação, quadro a quadro)

1. **A grade já está por baixo dos fios de luz.** São blocos escuros, e a luz pega de raspão em trechos das bordas. Não tem pontos.
2. **O texto apaga letra por letra.**
3. **O branco nasce pelas laterais.** O preto desce no meio, numa aba com ombros curvos.
4. **Enquanto o branco sobe, a grade desce na metade da velocidade** (`yPercent 0 → 50`).
5. **Logo abaixo da aba vem uma frase grande, centralizada, em tom escuro.**
