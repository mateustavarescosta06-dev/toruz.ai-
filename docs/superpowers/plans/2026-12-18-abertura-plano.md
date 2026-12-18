# Plano de construção: a árvore no torus de luz

Desenho aprovado: `docs/superpowers/specs/2026-12-18-abertura-arvore-torus-design.md`.

Cada fase cabe numa conversa nova. Antes de começar uma fase, leia o desenho e a fase 0.

Regras que valem em todas as fases:
- Nada de commit, push ou publicação sem o pedido do usuário.
- Nenhum gasto de crédito sem aprovação no chat.
- Os textos do site não mudam.

---

## Fase 0: o que já foi verificado (APIs permitidas)

### Palco atual (`origin/main`, 734edde)

- **`components/Stage.tsx`.** Relógio único e posição suavizada da rolagem, em telas:
  - `here = (scrollY - top) / unit` (L71)
  - `pos += (goal - pos) * (1 - exp(-dt * 8.5))` (L106-110)
  - `intro += dt / 2.9` (L111)
  - Movimento reduzido via `calm()` (L44-45).
  - Redução de qualidade (L148-156): `scene.quality(q *= 0.66)` quando mais de 30 de 60 quadros passam de 24 ms.
  - Perda de contexto (L185-192): marca `html[data-scene="off"]`.
  - Textos aparecem por `data-show="a b c d"` (L114-123).
- **`lib/scene/engine.ts`.** `createScene(canvas, calm, signals): Scene | null` (L97).
  - `Scene` = `{ render(pos, speed, time, dt, intro), project, resize, quality(scale), dim(light), sway(x, y), look }`.
  - Contexto: `getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" })` (L98).
  - Os auxiliares são privados do fechamento, não exportados: `compile(vs, fs)` (L102), `target` (L185), `bind` (L229), `sampler` (L233), `quad` (L238, triângulo de tela cheia).
  - DPR: `min(devicePixelRatio, 2)`, com orçamento de pixels de `(cssW < 820 ? 0.9e6 : 2.1e6) * scale` (L204-226).
  - Brilho somado: `blendFunc(ONE, ONE)` (L318).
- **`lib/scene/glsl.ts`.**
  - `HEAD` (L4-8, privado): `#version 300 es`, `precision highp float`.
  - `QUAD_VS` (L31-33) exporta `vUv`. Os fragment shaders declaram `in vec2 vUv; out vec4 o;`.
  - Uniformes `uXxx`, definidos com `gl.uniform*` direto.
  - Padrão de pontos sem atributos: `DUST_VS`/`DUST_FS` (L201-218, `gl_PointSize`, disco com `gl_PointCoord`).
- **Encaixe na página.**
  - `.scene { position: fixed; inset: 0; height: 100lvh; z-index: 0 }` (globals.css L43); a trilha de textos fica acima, em z 1.
  - Título: `section.act.hero.first` com `show(-2, -1, 0.12, BEAT.heroOut = 0.4)` (page.tsx L43).
  - O próximo texto começa em 0,7 (page.tsx L59).
  - De 0 a 1,2, os fios mostram o torus de perto, os riscos e o jato (script.ts SHOTS L154-171).
  - `TOTAL = 19.7`.
- **Ferramentas.**
  - Não há executor de testes. O padrão disponível é `node --test` com remoção de tipos do Node (local v26). `scripts/build-brand.mjs` L5 já importa `.ts` direto.
  - `tsc` não checa `.mjs`.

### Next 16 (`node_modules/next/dist/docs`)

- `public/` é servido em `/` (`public-folder.md` L9-11), com `Cache-Control: max-age=0` (L25-31).
- Não existe `next.config.*`.
- `next/image`: `priority` foi **descontinuado** em favor de `preload` (`image.md` L295-297). Para uma imagem de destaque acima da dobra, use `loading="eager"` + `fetchPriority="high"` (L289-291).
- Direção de arte com `<picture>` + `getImageProps()` (`image.md` L1347-1383). Não use `preload` nem `eager` com duas imagens alternadas por CSS (L1341).
- Alternativa permitida: `<picture>` com `<img fetchPriority="high">` simples, como `components/Lockup.tsx` já usa `<img>`.
- `'use client'` vai no topo do arquivo; o canvas roda dentro de `useEffect` (Stage.tsx é o exemplo).

### sharp 0.35.6 (`node_modules/sharp/dist/index.d.mts`)

- Import ESM padrão: `import sharp from "sharp"` (como em `scripts/build-brand.mjs` L4).
- Assinaturas:
  - `toBuffer({ resolveWithObject: true })` (:677)
  - `raw()` (:840)
  - `resize(w, h, { fit, position, kernel })` (:921)
  - `extract({ left, top, width, height })` (:952), só inteiros
  - `extend({ top, bottom, left, right, background, extendWith })` (:940)
  - `composite([{ input, top, left, blend, raw }])` (:304)
  - `webp({ quality, effort })` (:798)
  - `metadata()`/`stats()` leem a entrada original. Para medir o resultado, chame `toBuffer` antes.

### Higgsfield CLI 1.2.2 (preços de 18/12)

- Os flags de mídia aceitam um caminho local ou o id de um job anterior. A URL do resultado está em `result_url`, no topo de cada item do `--json`; não use `min_result_url`.
- Passe sempre `--aspect_ratio`: o padrão do `gpt_image_2_5` é 1:1 e o do `outpaint` é 21:9.
- O quadro aprovado é o job `f3c7be44-9047-4aa0-a5a2-8d3fbaf8ba06` (`gpt_image_2_5`, 16:9, 1k, 1344×752).

| Uso | Modelo e flags | Créditos |
|---|---|---|
| Aumentar a resolução | `bytedance_image_upscale --image-references <id> --resolution 4k` | 2 |
| Editar ou gerar com referência | `gpt_image_2_5 --image-references <id> --aspect_ratio 16:9 --resolution 2k --quality high` | 2,25 |
| Ampliar para 9:16 | `outpaint --image-references <id> --aspect_ratio 9:16` (sem prompt) | 2 |
| Plano B, vídeo | `seedance_2_5 --mode omni_reference --start-image A --end-image B --duration 4+ --generate_audio false` | rascunho `--draft true` 15 · 720p 5 s 35 · 1080p 5 s 80 |

### O que não fazer

- Não usar `mask` nem `flux_2_pro_outpaint` / `ideogram_4_6_precise_edit`: não funcionam pela CLI.
- Não confiar que uma edição de IA mantém os pixels. O centro é sempre colado de volta a partir do original.
- Não usar `priority` no `next/image`.
- Não importar os auxiliares privados do engine. A abertura tem o próprio módulo WebGL.

---

## Fase 1: base de trabalho

**Fazer**
1. Guardar o trabalho do ramo `roteiro-luz` sem perder nada:

   ```
   git stash push --include-untracked -m "roteiro-luz: véu, névoa e fotos (18/12)" -- lib/scene/engine.ts lib/scene/glsl.ts lib/scene/script.ts lib/scene/light.ts public/cenas
   ```

   `--include-untracked` leva `light.ts` e `public/cenas`. `docs/` e `.gitignore` ficam no lugar.
2. `git switch -c arvore-torus origin/main` (o nome `abertura` já existia, sem trabalho próprio).
3. Criar as pastas `public/abertura/`, `lib/opening/` e `scripts/opening/`.

**Verificar**
- `git stash list` mostra a entrada.
- `git log -1` aponta para 734edde.
- `npm run typecheck` passa.

---

## Fase 2: imagens (pede aprovação de ~11 créditos)

Fluxo, guardando cada original em `C:\tmp\toruz-imagens-higgsfield\abertura\`:

| # | Job | Entrada | Saída | Créditos |
|---|---|---|---|---|
| 1 | `bytedance_image_upscale --resolution 4k` | `f3c7be44-…` | quadro aprovado em alta | 2 |
| 2 | `gpt_image_2_5` 16:9 2k high: "remove the tree and its glow; keep rings, person, black void and camera unchanged" | job 1 | chão de cima, rascunho | 2,25 |
| 3 | `outpaint --aspect_ratio 9:16` | job 1 | quadro em pé, rascunho | 2 |
| 4 | `gpt_image_2_5` 16:9 2k high: o torus visto de baixo, como teto de luz, mesmas cores em volta, vão preto no centro | ref. job 1 | chão de baixo 16:9 | 2,25 |
| 5 | `gpt_image_2_5` 9:16 2k high: o mesmo teto em pé | ref. jobs 1 e 4 | chão de baixo 9:16 | 2,25 |

Total: ~10,75 créditos. Se uma rodada sair errada, pergunte antes de repetir.

**Montagem local: `scripts/opening/compose-plates.mjs`**
- Copie o padrão de pipeline de `scripts/build-brand.mjs` L68-73.
- **Base:** o job 1 reduzido para 2560×1432, que é o quadro de referência.
- **Chão de cima 16:9:**
  - Máscara: onde a diferença entre o job 2 (redimensionado) e a base passa de um limiar e fica acima da linha do chão. Dilatar a máscara e desfocar a borda.
  - O chão de cima é a base com o job 2 colado só dentro da máscara. Assim, fora da árvore, os pixels são os aprovados.
- **Quadro em pé:**
  - Use o job 3 só para o que estiver acima e abaixo da faixa central.
  - A faixa central é a própria base, encaixada pela largura.
  - O chão de cima em pé é a mesma montagem com o chão de cima 16:9 no centro.
- **Saída:** em `public/abertura/`, todos em WebP qualidade ~82:
  - `quadro-16x9.webp` e `quadro-9x16.webp`
  - `chao-cima-16x9.webp` e `chao-cima-9x16.webp`
  - `chao-baixo-16x9.webp` e `chao-baixo-9x16.webp`

**Verificar**
- Diferença média entre `quadro` e `chao-cima` fora da máscara = 0.
- O usuário vê as 6 imagens lado a lado antes da fase 3.

**Não fazer**
- Não usar a saída da IA como chão de cima direto.
- Não recortar o quadro aprovado para fazer a versão em pé.

---

## Fase 3: a árvore em pontos

**Fazer: `scripts/opening/make-points.mjs`** (ESM, sharp, `raw()`)
- Para cada orientação, compare `quadro` com `chao-cima` pixel a pixel. Quando a diferença de luminância passa de um limiar (começar em 6/255), o pixel vira candidato.
- Amostragem:
  - No máximo 60 mil pontos por orientação.
  - Probabilidade proporcional ao brilho da diferença, para manter os brilhos da copa.
  - Em alta resolução, use passo de 2 px para o tronco não virar uma massa.
- Cor de cada ponto = a cor do pixel em `quadro`, não a diferença. Assim a soma dos pontos com o chão reproduz o quadro.
- Profundidade `z`:
  - Distância horizontal até o eixo do tronco (o x médio da base), mais ruído, entre -1 e 1.
  - Sinal aleatório estável: um hash do índice.
- Formato binário `public/abertura/arvore-16x9.bin` e `arvore-9x16.bin` (feito):
  - Cabeçalho de 24 bytes: `"TRZ1"`, `u32 count`, `f32 baseX`, `f32 baseY`, `f32 célulaX`, `f32 célulaY` (fração da imagem).
  - Cada ponto (10 bytes): `u16 x`, `u16 y`, `i16 z`, `u8 r`, `u8 g`, `u8 b`, `u8 brilho`.
  - A cor é só o que a árvore soma ao chão (quadro − chão), para a soma refazer o quadro.
  - Resultado: 49 mil pontos (479 KB) e 36 mil (352 KB), célula de 3 px. Acima da linha do chão, a diferença média é 0,47/255 e a pior célula 8/255.
  - Abaixo da linha do chão, a árvore escura cobre os anéis, e isso um ponto somado não reproduz. Ali a foto fica até o giro começar (`ground`), e os pontos dessa faixa só acendem junto.

**Verificar**
- O script grava um PNG de controle que redesenha só os pontos sobre o `chao-cima`.
- A diferença média contra o `quadro` dentro da máscara deve ficar abaixo de 3/255.
- Cada arquivo tem 0,6 MB ou menos.

---

## Fase 4: o roteiro da abertura (função pura + testes)

**Fazer: `lib/opening/timeline.ts`**, sem imports do navegador:

```ts
export type OpeningState = {
  photo: number;      // céu: 1 = quadro original, 0 = chão sem árvore + pontos (0,10-0,15)
  ground: number;     // faixa do chão (abaixo de geometria.floor): o quadro fica até a árvore girar (0,15-0,24)
  title: number;      // opacidade do título
  turn: number;       // giro da árvore, 0..π
  shatter: number;    // quanto já se desfez, 0..1 (de fora para dentro)
  fade: number;       // brilho dos pontos, 1 → ~0,15 (sutil)
  descend: number;    // profundidade da câmera, 0..1
  plate: number;      // 0 = chão de cima, 1 = chão de baixo
  hover: number;      // poeira pairando do outro lado, 0..1
  out: number;        // opacidade do canvas da abertura, para entregar aos fios
};
export function openingAt(pos: number, calm: boolean): OpeningState;
```

- Janelas do desenho:
  - `photo`: 1 → 0 em 0,10-0,15.
  - `title`: 1 → 0 em 0,12-0,22.
  - `turn` e `shatter`: 0,15-0,45.
  - `descend`: 0,45-0,75.
  - `plate`: troca no preto, entre 0,58 e 0,62.
  - `hover`: 0,75-1.
  - `out`: 1 → 0 em 0,95-1,1.
- Com movimento reduzido: sem giro e sem partículas; `plate` em esmaecimento de 0,3 a 0,7.
- Use o mesmo `smooth`/`glide` do engine, copiado de engine.ts L6-9.

**Testes: `scripts/opening/timeline.test.mjs`**
- Rodar com `node --test`. Adicionar `"test": "node --test \"scripts/**/*.test.mjs\""` ao package.json (feito; 9 testes passam).
- Cobrir:
  - os valores nas posições 0; 0,1; 0,15; 0,45; 0,6; 0,75; 1;
  - posição negativa e acima de 1.1, sem NaN e dentro de 0..1;
  - função contínua: diferença entre `pos` e `pos + 1e-4` menor que 0,01 em toda a faixa;
  - modo `calm` sem giro.

**Verificar**
- `npm test` e `npm run typecheck` passam.

---

## Fase 5: desenho da cena (WebGL2)

**Fazer: `lib/opening/render.ts` e `lib/opening/glsl.ts`**
- `createOpening(canvas, calm): Opening | null`, com `Opening = { render(pos, time, dt), resize(), quality(scale), ready(): boolean }`.
- O contexto e os auxiliares (`compile`, `quad`) são cópias locais do padrão do engine (L98-114, L238).
  - Use `alpha: false`: a abertura cobre a tela inteira, e a entrega aos fios é feita pela opacidade CSS do canvas.
- Passe 1, chão:
  - Duas texturas (cima/baixo), com o mesmo ajuste "cover" e a orientação escolhida pelo aspecto da tela (`< 1` usa 9:16).
  - A aproximação é centrada no vão: `uv = c + (uv - c) / zoom`, com `zoom` vindo de `descend`. `c` é o centro do vão, medido na fase 2 e guardado em constante.
  - O vão escurece até o preto em `descend` ≈ 0,6, onde `plate` troca.
  - Se `photo > 0`, o chão de cima é misturado com o `quadro`.
- Passe 2, pontos (padrão de `DUST_VS`/`DUST_FS`, glsl.ts L201-218):
  - Atributos do binário: `x`, `y`, `z`, cor e brilho.
  - Giro em torno do eixo horizontal que passa pela base (`baseX`, `baseY`), na direção da câmera.
  - Ao se desfazer, o deslocamento cresce com a distância até a base: as pontas soltam primeiro e o tronco por último.
  - Tamanho e brilho caem até `fade`.
  - Cintilação com `hash(i) + time`.
  - Brilho somado `ONE, ONE`, como no engine L318.
- Orçamento de pixels igual ao do engine (L204-226). `quality(scale)` reduz a densidade de pontos desenhados (`count * scale`) e a resolução.

**Verificar**
- Uma página de teste local em `scripts/opening/preview.html`, só com a cena, sem a landing:
  - captura em 0; 0,1; 0,15; 0,3; 0,45; 0,6; 0,75; 1;
  - em 0,10 e 0,15, com o giro parado, a diferença entre as capturas tem de ficar abaixo de 3/255 na área da árvore.
- O usuário vê o movimento em vídeo ou GIF antes da fase 6. Este é o ponto de decisão do plano B.

**Não fazer**
- Não mexer em `lib/scene/*` nesta fase.

---

## Fase 6: encaixe na página

**Fazer**
- `components/Opening.tsx` (`'use client'`):
  - `<picture>` com `<source media="(max-aspect-ratio: 1/1)" srcSet="/abertura/quadro-9x16.webp">` e `<img src="/abertura/quadro-16x9.webp" fetchPriority="high" loading="eager" alt="">`, fixo atrás do título.
  - Um `<canvas className="opening">` por cima dele, só depois que `ready()` for verdadeiro.
- `components/Stage.tsx`:
  - Criar a abertura junto da cena atual e chamar `opening.render(pos, time, dt)` no mesmo `paint`, logo antes de `scene.render`.
  - Aplicar `out` como opacidade do canvas.
  - Pular `scene.render` enquanto `out === 1` e `pos < 0.9`, porque os fios ficam escondidos.
  - Redução de qualidade (L148-156) aplicada aos dois.
  - Perda de contexto: esconder a abertura e deixar a imagem.
- Encaixe provisório dos fios depois da abertura:
  - Em `lib/scene/script.ts`, exportar `OPENING = 1` e somar `OPENING` a todos os valores de `BEAT` exceto `heroOut`, e a `TOTAL` e aos números fixos de SHOTS[0..2] (L154-171).
  - Em `app/page.tsx`, somar `OPENING` aos números fixos do texto "Empresas físicas…" (L59-60).
  - Conferir com grep que não sobrou número fixo antigo entre 0,4 e 1,3.
- `app/globals.css`:
  - `.opening` e a imagem: `position: fixed; inset: 0; z-index: 0`, acima de `.scene`.
  - `html[data-scene="off"] .opening { display: none }`; nesse caso a imagem fica.
  - Movimento reduzido: o estado `calm` da timeline.

**Verificar**
- `npm run typecheck`, `npm test`, `npx next build`.
- Rolar de 0 a 2 e voltar, sem erro no console.
- O título continua legível: contraste ≥ 4,5 sobre o preto.

---

## Fase 7: verificação final

- Capturas em 0; 0,1; 0,15; 0,3; 0,45; 0,6; 0,75; 1 e 1,5:
  - em 1440×900 e 390×844 (`shoot.cjs` do rascunho de verificação);
  - também rolando para cima.
- Emenda foto→pontos: diferença abaixo de 3/255.
- Quadros por segundo e tempo de GPU contra a versão no ar (`gpulive.cjs`).
- Movimento reduzido: sem giro, com esmaecimento simples.
- Sem WebGL2: só a imagem.
- Peso dos arquivos de `public/abertura/`: ~1,5 MB no total.
- Grep de proibidos: `priority=`, `min_result_url`, imports de `lib/scene/engine` em `lib/opening`.
- Mostrar antes e depois ao usuário. Commit e publicação só com pedido explícito.

---

## Plano B (só se a fase 5 mostrar que a travessia ficou achatada)

- Gerar a travessia com `seedance_2_5`:
  - primeiro quadro: o chão de cima com aproximação máxima;
  - último quadro: o preto do vão.
  - Começar pelo rascunho `--draft true` (15 créditos), com aprovação.
- Avançar o vídeo pela rolagem só entre 0,45 e 0,62, com os pontos por cima.
