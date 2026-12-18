# Abertura: a árvore no torus de luz

Data: 18/12/2026
Estado: aprovado na conversa, por partes; falta a revisão deste documento.

## Objetivo

Trocar a primeira tela da landing da Toruz AI por uma cena cinematográfica: um torus de anéis de luz deitado no chão, com uma árvore de partículas no centro, o resto preto. Ao rolar, a árvore vira para o outro lado do torus, desfazendo-se em pontos de luz muito sutis, e a câmera atravessa o vão junto com ela. Do outro lado, os pontos ficam pairando, prontos para formar uma coisa nova que ainda será decidida.

Referência de partida: o rodapé do site Arbor (`2026-12-18-abertura/referencia-arbor.png`), apenas como inspiração de clima.

## Quadro aprovado

`2026-12-18-abertura/quadro-aprovado.png` (1344 × 752, Higgsfield, GPT Image 2.5, editado a partir de um quadro do Soul Cinematic).

- O torus é feito de fios finos de luz. A cor muda **em volta** do anel, como no símbolo da marca (`public/brand/simbolo-luminoso.webp`): petróleo à esquerda, verde, ouro, terracota à direita e uma emenda prata na frente. A cor não muda de dentro para fora.
- A árvore é grande e escura, com pontos de cor esparsos na copa, e o tronco acende onde toca a luz.
- Uma pessoa pequena, de pé nos anéis da frente, dá a escala.
- O alto do quadro é preto e recebe o título.

## Sequência na rolagem

A posição é contada em telas roladas desde o topo da página, de 0 a 1.

| Trecho | Posição | O que acontece |
|---|---|---|
| 1. Abertura viva | 0 → 0,15 | O quadro aprovado, idêntico. Os pontos da copa cintilam de leve e uma luz fraca corre devagar pelos anéis. O título atual fica no preto do alto, sem mudança de texto. |
| 2. A árvore vira | 0,15 → 0,45 | O título some. A árvore gira 180° em torno de uma linha deitada no anel, que passa pela base do tronco: a copa tomba em direção à câmera e desce para o vão. Ao mesmo tempo ela se desfaz de fora para dentro (as pontas da copa primeiro, o tronco por último) em pontos cada vez menores e mais fracos, quase invisíveis. Alguns pontos passam perto da câmera. |
| 3. A travessia | 0,45 → 0,75 | A câmera desce atrás da poeira, em direção ao vão. O vão cresce até tomar a tela. Nesse preto, o chão de cima dá lugar ao de baixo. Os pontos continuam na tela o tempo todo e atravessam junto. |
| 4. O outro lado | 0,75 → 1 | A câmera sai do vão por baixo. O torus é um teto de luz visto de baixo, com as mesmas cores em volta. A poeira desacelera e paira embaixo do teto, como uma nuvem rala. |

Rolar para cima desfaz tudo na ordem inversa: a poeira sobe pelo vão e remonta a árvore exatamente como no quadro.

## Peças

### Base de trabalho

- Ramo novo, criado a partir de `origin/main` (734edde). O ramo `roteiro-luz` fica guardado, sem uso.
- Depois da posição 1, a página segue como está no ar: os fios de luz do palco atual acendem por baixo da poeira. Esse encaixe é provisório e vai ser substituído quando a próxima cena for decidida.

### Imagens

Todas são geradas no Higgsfield a partir do quadro aprovado, com aprovação de créditos antes de cada rodada.

| Imagem | Como é feita | Formato |
|---|---|---|
| Chão de cima | O quadro aprovado editado sem a árvore: só os anéis, a pessoa e o preto. | 16:9 e 9:16 |
| Chão de baixo | O torus visto de baixo, como teto de luz, com as mesmas cores em volta e o vão no centro. Gerado com o quadro aprovado como referência. | 16:9 e 9:16 |
| Quadro em pé | O quadro aprovado ampliado para cima e para baixo até 9:16, sem recorte, com a árvore inalterada. | 9:16 |

Todas passam por aumento de resolução até a tela cheia (2560 px no lado maior) e são salvas em WebP. Custo estimado, com os preços consultados no Higgsfield em 18/12: ~11 créditos no total (detalhado no plano). Nenhuma edição de IA mantém os pixels exatos, então o centro de cada imagem é sempre colado de volta a partir do quadro aprovado.

### A árvore em pontos

- Um script offline compara o quadro com o chão sem árvore. Os pixels em que a diferença passa de um limiar são a árvore.
- Cada pixel desses vira um ponto, com a cor do quadro e a posição na imagem: entre 40 e 60 mil pontos.
- Cada ponto ganha uma profundidade calculada pela distância até o eixo do tronco, com ruído. Assim a copa tem volume quando gira.
- Os pontos de cada orientação (16:9 e 9:16) ficam num arquivo binário, de ~0,5 MB cada.

### Código

O código fica separado em partes pequenas, cada uma com uma função:

- **Roteiro da abertura** (`lib/opening/timeline.ts`): uma função pura que recebe a posição e devolve o giro, quanto já se desfez, a profundidade da câmera, a mistura entre os chãos e a opacidade do título. Não depende do navegador.
- **Leitor dos pontos** (`lib/opening/points.ts`): carrega o binário e monta os buffers.
- **Desenho da cena** (`lib/opening/render.ts`): em WebGL2, desenha os chãos (duas texturas com o mesmo enquadramento e a aproximação centrada no vão) e os pontos (brilho somado, tamanho pela distância e cintilação).
- **Componente da abertura** (`components/Opening.tsx`): o título e a tela da cena.
- **Script dos pontos** (`scripts/opening/make-points.mjs`): gera os binários a partir das imagens.

A abertura roda no mesmo relógio do palco atual (`components/Stage.tsx`), que já calcula a posição suavizada da rolagem. Assim, a abertura e os fios andam juntos.

## Emendas

1. **Da foto para os pontos.** Até pouco antes do giro, a tela mostra o quadro original. Entre 0,10 e 0,15, os pontos acendem exatamente em cima da árvore enquanto o quadro troca para o chão sem árvore. Como cor e posição são as mesmas, a troca não aparece.
2. **De cima para baixo.** Os dois chãos usam o vão como centro de aproximação. A troca acontece quando o vão ocupa a tela inteira de preto, e os pontos seguem visíveis por cima dela.
   - **Plano B:** se a aproximação de uma imagem plana parecer achatada, esse trecho vira um vídeo curto gerado no Higgsfield (primeiro quadro: o chão de cima; último quadro: o preto do vão), avançado pela rolagem, com os pontos por cima.
3. **Os pontos são contínuos.** Os mesmos pontos atravessam todos os trechos, sem serem recriados.

## Celular

- As telas em pé usam as versões 9:16 de todas as imagens e os pontos tirados do quadro em pé.
- O título fica no preto do alto, como no computador.

## Desempenho e casos especiais

- A primeira tela é uma `<img>` comum, carregada com prioridade, e aparece antes de qualquer código 3D. Os pontos e a cena carregam logo depois.
- Peso total estimado: ~1,5 MB.
- Em máquina fraca, a cena reduz o número de pontos em vez de perder fluidez, como o palco atual já faz.
- **Movimento reduzido:** nada gira nem se desfaz. Ao rolar, o quadro dá lugar ao chão de baixo com um esmaecimento simples.
- **Sem WebGL2:** fica a imagem parada e a página rola normalmente.

## Testes

- Testes automáticos do roteiro: posições-chave, limites (abaixo de 0 e acima de 1) e o mesmo resultado indo e voltando.
- A emenda da foto para os pontos: comparação pixel a pixel de quadros capturados em 0,10 e em 0,15, com o giro ainda parado. A diferença tem de ficar abaixo do que o olho percebe.
- Capturas nas posições 0, 0,1, 0,15, 0,3, 0,45, 0,6, 0,75 e 1, em 1440 × 900 e 390 × 844, também rolando para cima.
- Quadros por segundo, tempo da placa de vídeo e contraste do título.
- `tsc` e `next build`.
- Nada é publicado sem o "Sim, publique" do usuário.

## Fora deste documento

- A coisa nova que a poeira forma do outro lado.
- O resto da página depois da abertura.
- Os textos: continuam os atuais.
