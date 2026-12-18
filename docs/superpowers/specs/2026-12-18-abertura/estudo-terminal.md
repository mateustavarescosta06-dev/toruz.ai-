# Estudo: a abertura do terminal-industries.com

18/12/2026. Rolagem gravada em 1440 × 900, com capturas a cada 60 px nas primeiras quatro telas.
Folhas de quadros nesta pasta: `terminal-abertura-completa.jpg` e `terminal-passagem.jpg`.

## Técnica

- A abertura é **uma animação 3D pré-renderizada**: 410 quadros WebP (`/static/frames/home/desktop/webp/hero_anim_desktop_60_#.webp`, a 60 quadros por segundo, ~6,8 s). Um canvas desenha o quadro que corresponde à posição da rolagem, com ajuda de um worker próprio (`video-sequence.worker`).
- Mais abaixo, cada bloco usa vídeos também pré-renderizados (`vid_3-x_prerender.mp4`).
- Nada é montado em tempo real. A continuidade vem de ser **um plano-sequência só**, filmado de ponta a ponta. A rolagem só decide em que quadro dele o visitante está.

## O que acontece, em ordem (uma tomada contínua, sem corte)

1. **Real.** Um caminhão ao entardecer, de lado. A câmera sobe e recua devagar, como uma grua, e revela o pátio. O texto entra palavra por palavra, com a última letra em verde.
2. **A matéria muda, a câmera não para.** Uma onda passa pelos objetos: a superfície do caminhão vira **linhas finas e pontos de luz** (gêmeo digital), primeiro num trecho e depois no resto. A luz do entardecer apaga junto, e o real dá lugar ao digital no mesmo lugar e no mesmo enquadramento.
3. **A câmera entra no objeto.** Ela avança para dentro do caminhão em linhas, e os pontos flutuam em profundidade: grandes e desfocados na frente, pequenos e nítidos ao fundo.
4. **Abstrato.** Dentro dele, a cena vira fluxos de luz enevoados que **convergem para um centro** ("into one connected, automated system").
5. **Saída.** Escurece numa grade de quadrados, e a seção branca sobe por cima com a borda curva.

## Regras que tiro daí para a Toruz

- **Um plano só.** Nada de troca de imagem nem de "agora começa outra cena". O que muda é a matéria, e o lugar continua o mesmo.
- **A transformação acontece no objeto.** O caminhão vira linhas e pontos *no lugar*, por uma onda que percorre a forma. Nada some e reaparece.
- **Profundidade sempre.** Pontos na frente desfocados e maiores, ao fundo pequenos e nítidos.
- **O ambiente acompanha.** A luz do real apaga enquanto o digital acende.
- **O texto anda com a imagem**, palavra por palavra.
- **A técnica certa para isso é uma sequência pré-renderizada avançada pela rolagem**, não uma montagem em código de imagens paradas.

## O que eu tinha feito de errado

- Movi o torus e inventei uma descida da câmera pelo vão, com troca de imagens no preto.
- Ao girar, a árvore virava poeira cinza que sumia. Não ficava colorida e não continuava em nada.
- Montei a cena em código, por partes, em vez de um plano contínuo.
