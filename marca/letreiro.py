"""
Letreiro da Toruz AI (direção D, "Torus"). É daqui que saem os arquivos do nome:

    python marca/letreiro.py

- lib/wordmark.ts            contornos usados pelo componente Wordmark
- public/brand/nome-*.svg    só o nome
- public/brand/logo-*.svg    símbolo + nome

O furo do "o" é uma elipse inclinada para o mesmo lado que o furo do símbolo.
Há dois cortes: "grande" (títulos, rodapé) e "pequeno" (menu e assinaturas), com os traços finos reforçados.
Unidades: 1000 por em; a linha de base fica em y = 0 e o y cresce para cima.
"""
import math, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
K = 0.5523  # quarto de círculo em curva de Bézier

GRANDE = dict(H=714, X=500, s=98, h=50, ov=12, furo=(150, 212), giro=-49, T=560, z=420, zd=138, junta=.20, r_h=74,
              s2=64, h2=46, esp=dict(To=-50, or_=64, ru=48, uz=76, zA=226, AI=84))
PEQUENO = dict(H=714, X=516, s=106, h=76, ov=12, furo=(148, 196), giro=-49, T=566, z=430, zd=140, junta=.34, r_h=92,
               s2=78, h2=68, esp=dict(To=-34, or_=80, ru=62, uz=90, zA=240, AI=100))


class Contorno:
    def __init__(self, x, y):
        self.seg = [("M", (x, y))]

    def L(self, *pts):
        self.seg += [("L", p) for p in pts]
        return self

    def C(self, a, b, c):
        self.seg.append(("C", a, b, c))
        return self

    def vh(self, x, y):  # sai na vertical, chega na horizontal
        a, b = self.seg[-1][-1]
        return self.C(*vh((a, b), (x, y))[1:])

    def hv(self, x, y):  # sai na horizontal, chega na vertical
        a, b = self.seg[-1][-1]
        return self.C(*hv((a, b), (x, y))[1:])

    def mapa(self, f):
        n = Contorno(0, 0)
        n.seg = [(g[0], *[f(*p) for p in g[1:]]) for g in self.seg]
        return n

    def xs(self):
        return [p[0] for g in self.seg for p in g[1:]]

    def svg(self):
        return "".join(g[0] + " ".join(f"{x:g} {y:g}" for x, y in ((round(a, 1), round(b, 1)) for a, b in g[1:])) for g in self.seg) + "Z"


def vh(p, q):
    return p, (p[0], p[1] + K * (q[1] - p[1])), (q[0] - K * (q[0] - p[0]), q[1]), q


def hv(p, q):
    return p, (p[0] + K * (q[0] - p[0]), p[1]), (q[0], q[1] - K * (q[1] - p[1])), q


def corta(c, x):
    """Divide a curva onde ela cruza a vertical x; devolve as duas partes."""
    f = lambda t: sum(b * p[0] for b, p in zip(((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3), c))
    lo, hi, sobe = 0, 1, f(1) > f(0)
    for _ in range(50):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if (f(m) < x) == sobe else (lo, m)
    m = (lo + hi) / 2
    mix = lambda a, b: (a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m)
    a, b, d = mix(c[0], c[1]), mix(c[1], c[2]), mix(c[2], c[3])
    e, g = mix(a, b), mix(b, d)
    p = mix(e, g)
    return (c[0], a, e, p), (p, g, d, c[3])


def ret(x0, y0, x1, y1):
    return Contorno(x0, y0).L((x1, y0), (x1, y1), (x0, y1))


def elipse(cx, cy, rx, ry, giro=0, furo=False):
    ry_ = -ry if furo else ry  # o furo corre no sentido contrário
    c = Contorno(cx + rx, cy).vh(cx, cy + ry_).hv(cx - rx, cy).vh(cx, cy - ry_).hv(cx + rx, cy)
    a = math.radians(giro)
    return c.mapa(lambda x, y: (cx + (x - cx) * math.cos(a) - (y - cy) * math.sin(a), cy + (x - cx) * math.sin(a) + (y - cy) * math.cos(a)))


def letras(p):
    H, X, s, h, ov = (p[k] for k in ("H", "X", "s", "h", "ov"))
    R = X / 2 + ov + 6
    # T
    W, a = p["T"], (p["T"] - s) / 2
    T = [Contorno(a, 0).L((a + s, 0), (a + s, H - h - 4), (W, H - h - 4), (W, H), (0, H), (0, H - h - 4), (a, H - h - 4))]
    # o: círculo por fora, elipse inclinada por dentro
    o = [elipse(R, X / 2, R, X / 2 + ov), elipse(R, X / 2, *p["furo"], giro=p["giro"], furo=True)]
    hs = s * .96
    # r: haste e um quarto de anel
    topo, yb, cx, xe, rh = X + ov, X - 230 + ov, R * .8, R * .9, p["r_h"]
    fora = corta(vh((hs * (1 - p["junta"]), yb), (cx, topo)), hs)[1]
    r = [Contorno(0, 0).L((hs, 0), (hs, yb)).vh(cx + hs * .04, topo - rh).L((xe, topo - rh), (xe, topo), (cx, topo)).C(fora[2], fora[1], fora[0]).L((hs, X), (0, X))]
    # u: meio anel e haste
    w, yb = 2 * R * .9, 250 - ov
    m, uh = w / 2, h + 6
    fora = corta(hv((m, -ov), (w - hs + hs * p["junta"], yb)), w - hs)[0]
    u = [Contorno(0, X).L((0, yb)).vh(m, -ov).C(*fora[1:]).L((w - hs, 0), (w, 0), (w, X), (w - hs, X), (w - hs, yb)).vh(m - hs * .04, uh - ov).hv(hs, yb).L((hs, X))]
    # z
    W, d, zh = p["z"], p["zd"], h + 4
    z = [Contorno(0, 0).L((W, 0), (W, zh), (d, zh), (W, X - zh), (W, X), (0, X), (0, X - zh), (W - d, X - zh), (0, zh))]
    # A e I, mais leves
    s2, h2, W, ap, y = p["s2"], p["h2"], 600, p["s2"], 168
    e, dx = (W - ap) / 2, s2 * 1.06
    k = e / H
    A = [Contorno(0, 0).L((dx, 0), (dx + k * y, y), (W - dx - k * y, y), (W - dx, 0), (W, 0), (e + ap, H), (e, H)),
         Contorno(W / 2, (W / 2 - dx) / k).L((W - dx - k * (y + h2), y + h2), (dx + k * (y + h2), y + h2))]
    return dict(T=T, o=o, r=r, u=u, z=z, A=A, I=[ret(0, 0, s2, H)])


def monta(p, ia=True, soltas=False):
    """Junta as letras com os espaços. Com `soltas`, devolve um contorno por letra."""
    g, e, x, saida = letras(p), p["esp"], 0, []
    for nome, vao in [("T", 0), ("o", e["To"]), ("r", e["or_"]), ("u", e["ru"]), ("z", e["uz"])] + ([("A", e["zA"]), ("I", e["AI"])] if ia else []):
        xs = [v for c in g[nome] for v in c.xs()] if nome != "o" else g[nome][0].xs()
        x += vao
        saida.append("".join(c.mapa(lambda a, b, d=x - min(xs): (a + d, p["H"] - b)).svg() for c in g[nome]))
        if nome == "o":
            centro = x + (max(xs) - min(xs)) / 2
        x += max(xs) - min(xs)
    return (saida, centro) if soltas else ("".join(saida), round(x))


if __name__ == "__main__":
    nome, peq = monta(GRANDE), monta(PEQUENO)
    curto = monta(GRANDE, ia=False)
    soltas, cx = monta(GRANDE, ia=False, soltas=True)
    X, ov = GRANDE["X"], GRANDE["ov"]
    o = f'{{ cx: {cx:g}, cy: {GRANDE["H"] - X / 2:g}, rx: {X / 2 + ov + 6:g}, ry: {X / 2 + ov:g}, hole: [{GRANDE["furo"][0]}, {GRANDE["furo"][1]}], tilt: {-GRANDE["giro"]} }}'
    linha = lambda k, v: f'  {k}: {{ width: {v[1]}, d: "{v[0]}" }},\n'
    (RAIZ / "lib/wordmark.ts").write_text(
        "// Gerado por marca/letreiro.py. Não edite à mão.\n/** Altura das maiúsculas: 714 unidades de 1000 por em. */\nexport const capHeight = 714;\n\nexport const wordmark = {\n"
        + linha("display", nome) + linha("small", peq) + "};\n\n"
        + "/** \"Toruz\" letra por letra, para o nome gigante do rodapé. O furo do \"o\" vem à parte porque gira. */\n"
        + f"export const bigWord = {{\n  width: {curto[1]},\n  letters: [\n" + "".join(f'    "{d}",\n' for d in soltas) + f"  ],\n  o: {o},\n}};\n", encoding="utf-8", newline="\n")
    marca = RAIZ / "public/brand"
    for cor, tinta in (("branco", "#fff"), ("preto", "#0d0f12")):
        (marca / f"nome-{cor}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 {nome[1]} 738"><title>Toruz AI</title><path fill="{tinta}" d="{nome[0]}"/></svg>\n', encoding="utf-8")
        simbolo = re.search(r"<g.*</g>", (marca / f"simbolo-{cor}.svg").read_text(encoding="utf-8"), re.S).group(0)
        alt = 40.0  # altura das maiúsculas ao lado do símbolo de 96
        esc = alt / 714
        (marca / f"logo-{cor}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {round(116 + nome[1] * esc + 1)} 96"><title>Toruz AI</title>{simbolo}<path fill="{tinta}" transform="translate(116 {48 - alt / 2:g}) scale({esc:.5f})" d="{nome[0]}"/></svg>\n', encoding="utf-8")
    print("larguras", nome[1], peq[1], curto[1])
