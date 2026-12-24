/* =====================================================
   LAS ESCULTURAS: cada razón es una figura hecha de puntos de luz.
   Una figura es una lista de partes: [peso, punto(), color, tamaño, movimiento]
   Movimientos: 0 quieto · 1 humo · 2 flotar · 3 aletear · 4 piecitos · 5 parpadeo · 6 girar · 7 nieve · 8 titilar
   ===================================================== */
const Formas = (() => {
  const R = Math.random, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, sqrt, pow, abs, floor, min, max } = Math;
  const gauss = () => (R() + R() + R() - 1.5) / 1.5;
  const mezcla = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t), mezcla(a[2], b[2], t)];
  const hex = h => [1, 3, 5].map(k => pow(parseInt(h.slice(k, k + 2), 16) / 255, 2.2));
  const ORO = hex("#ffc46b"), ORO_CLARO = hex("#ffe7b0"), ROSA = hex("#ff6f9c"), ROJO = hex("#f0224f"), VINO = hex("#9c1240"),
    BLANCO = hex("#fff4ea"), AZUL = hex("#6fa8ff"), VERDE = hex("#2fbf7a"), VERDE_OSC = hex("#0f7a50"), CAFE = hex("#b0622c"), DURAZNO = hex("#ff9d6e"), LILA = hex("#b58cff"), CELESTE = hex("#8fe0ff");

  /* ----- Piezas básicas ----- */
  const linea = (a, b, g = .006) => () => { const t = R(); return [mezcla(a[0], b[0], t) + gauss() * g, mezcla(a[1], b[1], t) + gauss() * g, mezcla(a[2], b[2], t) + gauss() * g]; };
  const aristas = (x, y, z, w, h, d) => {
    const l = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      l.push([linea([x - w / 2, y + a * h / 2, z + b * d / 2], [x + w / 2, y + a * h / 2, z + b * d / 2]), w]);
      l.push([linea([x + a * w / 2, y - h / 2, z + b * d / 2], [x + a * w / 2, y + h / 2, z + b * d / 2]), h]);
      l.push([linea([x + a * w / 2, y + b * h / 2, z - d / 2], [x + a * w / 2, y + b * h / 2, z + d / 2]), d]);
    }
    const total = l.reduce((s, e) => s + e[1], 0);
    return () => { let k = R() * total; for (const e of l) if ((k -= e[1]) <= 0) return e[0](); return l[0][0](); };
  };
  const caras = (x, y, z, w, h, d) => () => {
    const u = R() - .5, v = R() - .5, s = R() < .5 ? -.5 : .5, k = R() * (w * h + d * h + w * d);
    return k < w * h ? [x + u * w, y + v * h, z + s * d] : k < w * h + d * h ? [x + s * w, y + v * h, z + u * d] : [x + u * w, y + s * h, z + v * d];
  };
  const esfera = (x, y, z, r) => () => { const c = R() * 2 - 1, a = R() * TAU, s = sqrt(1 - c * c); return [x + r * s * cos(a), y + r * c, z + r * s * sin(a)]; };
  const tubo = (curva, radio) => () => {
    const t = R(), p = curva(t), a = R() * TAU, r = typeof radio === "function" ? radio(t) : radio;
    return [p[0] + cos(a) * r, p[1] + sin(a) * r * .6, p[2] + sin(a) * r];
  };
  const bezier = (a, b, c, d) => t => { const k = 1 - t; return [0, 1, 2].map(i => k * k * k * a[i] + 3 * k * k * t * b[i] + 3 * k * t * t * c[i] + t * t * t * d[i]); };
  const inclinar = (p, a) => [p[0], p[1] * cos(a) - p[2] * sin(a), p[1] * sin(a) + p[2] * cos(a)];
  const elegir = l => l[floor(R() * l.length)];

  /* ----- Portada: la caja de regalo ----- */
  const caja = () => {
    const cinta = (w, h, d, y) => () => {
      const u = (R() - .5) * .24, v = (R() - .5) * h, q = floor(R() * 4);
      return q < 2 ? [u, y + v, (q ? 1 : -1) * d / 2 * 1.012] : [(q === 2 ? 1 : -1) * w / 2 * 1.012, y + v, u];
    };
    const lazo = s => () => { const t = R() * TAU, k = pow(sin(t / 2), 2), b = R() < .4 ? (R() < .5 ? -.1 : .1) : (R() - .5) * .2; return [s * .62 * k, .56 + .25 * k + .2 * sin(t) * (1 + .1 * s), b * (1 + k * .5) + s * .12 * k]; };
    const cola = s => () => { const t = R(); return [s * (.05 + .42 * t), .56 + .1 * sin(t * PI) - .05 * t, .1 + .56 * t + (R() - .5) * .13]; };
    return [
      [5, aristas(0, -.35, 0, 1.3, 1, 1.3), ROSA, 1.1, 0], [6, caras(0, -.35, 0, 1.3, 1, 1.3), VINO, .9, 0],
      [4, aristas(0, .3, 0, 1.46, .3, 1.46), ROSA, 1.2, 0], [3.4, caras(0, .3, 0, 1.46, .3, 1.46), ROJO, .9, 0],
      [4.5, cinta(1.3, 1, 1.3, -.35), ORO, 1, 0], [2, cinta(1.46, .3, 1.46, .3), ORO, 1, 0],
      [2.6, () => { const u = (R() - .5) * .24, v = (R() - .5) * 1.46; return R() < .5 ? [u, .455, v] : [v, .455, u]; }, ORO, 1, 0],
      [4, lazo(1), ORO_CLARO, 1.05, 0], [4, lazo(-1), ORO_CLARO, 1.05, 0], [1, cola(1), ORO, 1, 0], [1, cola(-1), ORO, 1, 0],
      [.7, esfera(0, .6, .03, .09), BLANCO, 1.1, 0], [.5, () => [gauss() * 1.7, gauss() * 1.5, gauss() * 1.4], ORO_CLARO, 1.5, 8]
    ];
  };

  /* ----- 1. El hogar ----- */
  const casa = () => {
    const X = .72, Z = .52, suelo = -.82, alto = .02, cumbre = .72;
    const techo = () => { const f = floor(R() * 13) / 13 + R() * .022, s = R() < .5 ? -1 : 1, u = R() * 2 - 1; return [u * (X + .13), mezcla(alto - .1, cumbre, f), s * (Z + .16) * (1 - f)]; };
    const ventana = (x, y, w, h) => () => [x + (R() - .5) * w, y + (R() - .5) * h, Z + .01];
    const marco = (x, y, w, h) => { const l = [linea([x - w / 2, y - h / 2, Z + .02], [x + w / 2, y - h / 2, Z + .02]), linea([x - w / 2, y + h / 2, Z + .02], [x + w / 2, y + h / 2, Z + .02]), linea([x - w / 2, y - h / 2, Z + .02], [x - w / 2, y + h / 2, Z + .02]), linea([x + w / 2, y - h / 2, Z + .02], [x + w / 2, y + h / 2, Z + .02]), linea([x, y - h / 2, Z + .02], [x, y + h / 2, Z + .02]), linea([x - w / 2, y, Z + .02], [x + w / 2, y, Z + .02])]; return () => elegir(l)(); };
    const hastial = () => { const s = R() < .5 ? -1 : 1, f = 1 - sqrt(R()); return [s * X, mezcla(alto, cumbre - .03, f), (R() * 2 - 1) * Z * (1 - f)]; };
    const pino = (x, z, h) => () => { const f = R(), k = 1 - ((f * 4) % 1) * .4, r = (1 - f) * .2 * k * (.6 + .4 * R()), a = R() * TAU; return [x + cos(a) * r, suelo + .06 + f * h, z + sin(a) * r]; };
    return [
      [4, aristas(0, (suelo + alto) / 2, 0, X * 2, alto - suelo, Z * 2), DURAZNO, 1.1, 0],
      [5, () => { const y = suelo + floor(R() * 11) / 11 * (alto - suelo), s = R() < .5 ? -1 : 1, u = R() * 2 - 1; return R() < .6 ? [u * X, y, s * Z] : [s * X, y, u * Z]; }, CAFE, .9, 0],
      [9, techo, ROSA, 1, 0], [1.4, hastial, CAFE, .9, 0],
      [1.6, () => elegir([linea([-X - .13, cumbre, 0], [X + .13, cumbre, 0]), linea([-X - .13, alto - .1, Z + .16], [X + .13, alto - .1, Z + .16]), linea([X + .13, cumbre, 0], [X + .13, alto - .1, Z + .16]), linea([-X - .13, cumbre, 0], [-X - .13, alto - .1, Z + .16])])(), BLANCO, 1.1, 0],
      [2.6, ventana(-.42, -.34, .32, .34), ORO, 1.15, 8], [2.6, ventana(.42, -.34, .32, .34), ORO, 1.15, 8],
      [.9, marco(-.42, -.34, .32, .34), BLANCO, 1, 0], [.9, marco(.42, -.34, .32, .34), BLANCO, 1, 0],
      [1.5, () => { for (;;) { const x = (R() * 2 - 1) * .13, y = R() * .52; if (y < .39 || x * x + (y - .39) * (y - .39) < .017) return [x, suelo + y, Z + .02]; } }, ROJO, 1, 0],
      [.12, esfera(.08, suelo + .22, Z + .04, .012), BLANCO, 1.6, 0],
      [1.4, caras(.4, .7, -.18, .17, .46, .17), DURAZNO, 1, 0], [.6, aristas(.4, .7, -.18, .18, .47, .18), BLANCO, 1, 0],
      [2, () => { const t = R(); return [.4 + gauss() * (.03 + t * .1), .95 + t * .7, -.18 + gauss() * (.03 + t * .1)]; }, hex("#cbb6d8"), 1.3, 1],
      [2, pino(-1.02, .1, .8), VERDE, 1, 0], [1.6, pino(1.03, -.1, .62), VERDE, 1, 0],
      [2.6, () => { const a = R() * TAU, r = sqrt(R()) * 1.3; return [cos(a) * r, suelo - .01, sin(a) * r * .8]; }, hex("#a9b8ff"), .9, 0],
      [1, () => { const t = R(); return [gauss() * .1 + .16 * sin(t * 3), suelo, Z + t * .55]; }, ORO, 1.1, 8]
    ];
  };

  /* ----- 2. La risa que arregla: un corazón reparado con oro ----- */
  const hx = t => pow(sin(t), 3) * 1.02, hy = t => (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 15.7 + .08;
  const corazon = (t, q, cara, gordo = .46) => [q * hx(t), q * hy(t), cara * gordo * sqrt(max(0, 1 - q * q))];
  const kintsugi = () => {
    const vetas = [];
    const crecer = (t, q, dir, n) => {
      const via = [[t, q]];
      while (q < 1 && n-- > 0) { q += .035 + R() * .05; t += dir * .06 + gauss() * .3 * (1.15 - q); via.push([t, min(1, q)]); if (R() < .16 && n > 4) crecer(t, q, -dir * 2.2, n - 2); }
      vetas.push(via);
    };
    for (let k = 0; k < 9; k++) crecer(k / 9 * TAU + gauss() * .2, .04, R() < .5 ? -1 : 1, 26);
    const tramos = [];
    vetas.forEach(v => { for (let k = 1; k < v.length; k++) tramos.push([v[k - 1], v[k]]); });
    return [
      [15, () => corazon(R() * TAU, sqrt(R()), R() < .62 ? 1 : -1), p => mix3(VINO, ROSA, max(0, min(1, p[1] * .6 + .5))), 1, 0],
      [4, () => { const t = R() * TAU, q = 1 - R() * R() * .1; return corazon(t, q, R() < .5 ? 1 : -1); }, ROSA, 1, 0],
      [10, () => { const [a, b] = elegir(tramos), k = R(), p = corazon(mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), 1); return [p[0] + gauss() * .012, p[1] + gauss() * .012, p[2] + .015]; }, ORO_CLARO, 1.25, 8],
      [.8, () => { const a = R() * TAU, r = 1.05 + R() * .4; return [cos(a) * r, sin(a) * r, gauss() * .5]; }, ORO, 1.3, 8]
    ];
  };

  /* ----- 3. La mirada ----- */
  const ojo = () => {
    const A = 1.16, arriba = x => .56 * pow(max(0, cos(x / A * PI / 2)), .85), abajo = x => -.4 * pow(max(0, cos(x / A * PI / 2)), .95);
    const bulto = (x, y) => .34 * sqrt(max(0, 1 - (x * x + y * y) / 1.45));
    const IR = .44, dentro = (x, y) => y < arriba(x) && y > abajo(x);
    const iris = () => {
      for (;;) {
        const n = floor(R() * 150), a = n / 150 * TAU + gauss() * .012, q = pow(R(), .8), r = .16 + (IR - .16) * q * (.9 + .1 * sin(n * 7.3)), x = cos(a) * r, y = sin(a) * r + .05;
        if (dentro(x, y)) return [x, y, bulto(x, y) + .03 - q * .02];
      }
    };
    const pestana = () => {
      const k = floor(R() * 34) / 33, x = mezcla(-.98, 1.08, k), y = arriba(x), t = R(), l = .15 + .13 * sin(k * PI) + .09 * k + .025 * sin(k * 91), ang = mezcla(2.45, .55, k) + .12 * sin(k * 57);
      return [x + cos(ang) * l * t, y + sin(ang) * l * (t - .32 * t * t) + .05 * t * t, bulto(x, y) + .1 * t + gauss() * .004];
    };
    return [
      [5, () => { const x = (R() * 2 - 1) * A; return [x, arriba(x) + abs(gauss()) * .02, bulto(x, arriba(x)) + .02]; }, BLANCO, 1.2, 5],
      [2.6, () => { const x = (R() * 2 - 1) * A; return [x, abajo(x) - abs(gauss()) * .012, bulto(x, abajo(x)) + .02]; }, DURAZNO, 1, 5],
      [2, () => { const x = (R() * 2 - 1) * A * .95; return [x + .02, arriba(x * .97) + .13 + gauss() * .012, bulto(x, .5) - .02]; }, ROSA, .9, 5],
      [7, pestana, ORO_CLARO, 1, 5],
      [16, iris, p => { const r = sqrt(p[0] * p[0] + (p[1] - .05) * (p[1] - .05)) / IR; return r < .52 ? mix3(ORO_CLARO, ORO, r / .52) : mix3(ORO, hex("#c4541c"), (r - .52) / .48); }, 1.05, 5],
      [2.4, () => { for (;;) { const a = R() * TAU, r = IR + gauss() * .012, x = cos(a) * r, y = sin(a) * r + .05; if (dentro(x, y)) return [x, y, bulto(x, y) + .02]; } }, DURAZNO, 1.1, 5],
      [.8, esfera(.13, .2, .37, .045), BLANCO, 1.4, 5],
      [3, () => { for (;;) { const x = (R() * 2 - 1) * A, y = R() - .42; if (dentro(x, y) && x * x + (y - .05) * (y - .05) > IR * IR) return [x, y, bulto(x, y)]; } }, hex("#8fa4e8"), .8, 5],
      [5, () => { const k = R(), x = mezcla(-.95, 1.12, k), g = .075 * sin(pow(k, .6) * PI) + .012, u = R(); return [x + u * .09, .83 + .2 * sin(pow(k, .8) * PI * .92) + (u - .5) * g * 2, .12 + gauss() * .01]; }, CAFE, 1, 2]
    ];
  };

  /* ----- 4. Crees en mí: alas ----- */
  const alas = () => {
    const brazo = bezier([.05, -.25, 0], [.2, .35, 0], [.5, .82, 0], [1.02, .78, 0]);
    const pluma = (n, desde, hasta, largo, ancho, a0, a1, z) => () => {
      const i = floor(R() * n) / (n - 1), s = R() < .5 ? -1 : 1, p = brazo(mezcla(desde, hasta, i)), ang = mezcla(a0, a1, pow(i, 1.25)), l = largo(i), t = R(), eje = R() < .22;
      const w = ancho * pow(sin(PI * pow(t, .55)), .7) * (eje ? 0 : (R() < .45 ? (R() < .5 ? -1 : 1) : R() * 2 - 1));
      const comba = .16 * t * t * (1 - i * .4);
      const x = p[0] + cos(ang) * l * t - sin(ang) * w + comba * .4, y = p[1] + sin(ang) * l * t + cos(ang) * w - comba;
      return [s * x, y, z - .3 * x * x * .5 + i * .02];
    };
    const tono = p => mix3(ORO, BLANCO, min(1, abs(p[0]) * .8 + .1));
    return [
      [15, pluma(15, .08, 1, i => .55 + .42 * pow(i, .7), .05, -1.75, -.2, 0), p => mix3(CELESTE, BLANCO, min(1, max(0, p[1] + .7))), 1, 3],
      [9, pluma(14, .1, .97, i => .36 + .2 * i, .045, -1.7, -.3, .05), tono, 1, 3],
      [6, pluma(13, .12, .95, i => .2 + .1 * i, .036, -1.6, -.4, .09), ORO, 1, 3],
      [3, () => { const t = R(), p = brazo(t), s = R() < .5 ? -1 : 1; return [s * (p[0] + gauss() * .025), p[1] + gauss() * .03, .1 - .15 * p[0] * p[0]]; }, ORO_CLARO, 1.15, 3],
      [1, () => [gauss() * .16, -.25 + gauss() * .3, gauss() * .16], ORO_CLARO, 1.4, 8],
      [.8, () => [gauss() * 1.3, -.95 + R() * 1.9, gauss() * .8], CELESTE, 1.1, 8]
    ];
  };

  /* ----- 5. El abrazo ----- */
  const abrazo = () => {
    const cuerpo = (x0, x1, alto, ancho, z) => () => {
      const t = R(), a = R() * TAU, pliegue = 1 + .06 * sin(a * 9 + t * 5) * (1 - t);
      const perfil = t < .5 ? mezcla(ancho, ancho * .62, pow(t / .5, .8)) : mezcla(ancho * .62, ancho * .74, sin((t - .5) / .36 * PI / 2 * min(1, .36 / max(.001, t - .5)) ));
      const r = perfil * (t > .84 ? .24 + .76 * sqrt(max(0, 1 - pow((t - .84) / .16, 2))) : 1) * pliegue;
      return [mezcla(x0, x1, t * t) + cos(a) * r, -1.05 + t * alto, z + sin(a) * r * .72];
    };
    const arco = (pts, r) => tubo(bezier(...pts), t => r * (1 - .25 * t));
    const pelo = () => { const k = R(), t = R(), a = mezcla(-.5, 2.9, k); return [.17 + cos(a) * .19 + t * .16 + .04 * sin(t * 7 + k * 5), .56 + sin(a) * .2 * (1 - t) - t * .78, -.03 + sin(k * 9) * .16]; };
    return [
      [10, cuerpo(-.34, -.22, 1.45, .4, -.04), p => mix3(hex("#2a56d8"), CELESTE, (p[1] + 1.05) / 1.5), 1, 0],
      [9, cuerpo(.32, .2, 1.32, .42, .06), p => mix3(VINO, ROSA, (p[1] + 1.05) / 1.35), 1, 0],
      [3.4, esfera(-.13, .64, 0, .205), CELESTE, 1, 0], [3, esfera(.155, .53, .05, .185), hex("#ffb7c4"), 1, 0],
      [4.4, pelo, DURAZNO, 1, 0],
      [1.6, () => { const k = R() * 2.6 + .5, r = .215 + R() * .03; return [-.14 + cos(k) * r, .67 + sin(k) * r, gauss() * .17]; }, hex("#4c7dff"), 1, 0],
      [3.4, arco([[-.44, .16, .06], [-.42, -.12, .42], [.12, -.16, .5], [.4, .0, .3]], .062), CELESTE, 1.1, 0],
      [3, arco([[.42, .1, .12], [.36, .02, .44], [-.02, .3, .44], [-.32, .33, .26]], .052), hex("#ffb7c4"), 1.1, 0],
      [4, () => { const n = 1 + floor(R() * 5), a = R() * TAU, r = .55 + n * .16; return [cos(a) * r, -1.06, sin(a) * r * .8]; }, p => mix3(LILA, hex("#33306e"), min(1, sqrt(p[0] * p[0] + p[2] * p[2]) / 1.4)), 1, 0],
      [.7, () => [gauss() * 1.3, gauss() * 1.2, gauss()], ORO_CLARO, 1.2, 8]
    ];
  };

  /* ----- 6. El tintico y los piecitos ----- */
  const tinto = () => {
    const C = .06, radio = t => mezcla(.3, .56, pow(t, .55)), H = .66;
    const pared = () => { const t = R() < .3 ? floor(R() * 12) / 12 : R(), a = R() * TAU, r = radio(t); return [cos(a) * r, C + t * H, sin(a) * r]; };
    const pie = s => {
      const bolas = [[0, -.13, .085, .1], [.012, .05, .115, .12]], dedos = [[-.085, .205, .044], [-.018, .225, .034], [.036, .215, .03], [.081, .19, .027], [.117, .158, .024]];
      return () => {
        let x, y;
        if (R() < .42) { const d = elegir(dedos), a = R() * TAU, r = d[2] * (R() < .6 ? 1 : sqrt(R())); x = d[0] + cos(a) * r; y = d[1] + sin(a) * r * 1.15; }
        else { const t = R(), b = mix3(bolas[0], bolas[1], t), ancho = mezcla(.082, .118, t) - .026 * sin(t * PI), borde = R() < .5 ? (R() < .5 ? -1 : 1) : R() * 2 - 1; x = b[0] + borde * ancho; y = mezcla(-.15, .07, t); if (R() < .3) { const a = R() * PI, q = R() < .5; x = q ? cos(a) * .082 : .012 + cos(a) * .118; y = q ? -.15 - sin(a) * .08 : .07 + sin(a) * .07; } }
        return [s * (x + .19), y - .61, .72 + gauss() * .015];
      };
    };
    return [
      [12, pared, p => mix3(ROJO, hex("#ffd9cc"), pow(max(0, (p[1] - C) / H), 1.5)), 1, 0],
      [3, () => { const a = R() * TAU; return [cos(a) * (.56 + gauss() * .012), C + H, sin(a) * (.56 + gauss() * .012)]; }, BLANCO, 1.2, 0],
      [4.5, () => { const a = R() * TAU, r = sqrt(R()) * .53; return [cos(a) * r, C + H - .07, sin(a) * r]; }, CAFE, 1, 0],
      [.8, () => { const a = R() * TAU, r = .36 + gauss() * .05; return [cos(a) * r, C + H - .065, sin(a) * r]; }, ORO, 1, 0],
      [3.2, tubo(t => { const a = mezcla(1.75, -1.75, t); return [.53 + cos(a) * .25, C + .36 + sin(a) * .22, 0]; }, .038), hex("#ff8f86"), 1.05, 0],
      [6, () => { const a = R() * TAU, r = R() < .35 ? .95 + gauss() * .01 : .3 + sqrt(R()) * .65; return [cos(a) * r, C - .05 + .1 * pow(r / .95, 3), sin(a) * r]; }, p => mix3(VINO, BLANCO, pow(min(1, sqrt(p[0] * p[0] + p[2] * p[2]) / .95), 6)), 1, 0],
      [4.5, () => { const t = R(), h = floor(R() * 3) - 1; return [h * .2 + .1 * sin(t * 6 + h * 2) + gauss() * (.012 + t * .04), C + H + t * .75, h * .1 + gauss() * .04]; }, hex("#ffe2d0"), 1.1, 1],
      [4, pie(1), DURAZNO, 1.1, 4], [4, pie(-1), DURAZNO, 1.1, 4]
    ];
  };

  /* ----- 7. La rosa, con todo y espinas ----- */
  const rosa = () => {
    const N = 26, T = .78, sube = .5;
    const petalo = () => {
      const i = floor(pow(R(), .72) * N), f = i / (N - 1), a0 = i * 2.39996, borde = R() < .34, v = borde ? 1 : pow(R(), .6), u = R() * 2 - 1;
      const w = (1.35 - .5 * f) * u, alto = 1 - .16 * pow(abs(u), 3) + .025 * sin(u * 9 + i);
      const vv = v * alto, r = .035 + f * .2 * pow(vv, .5) + (.05 + f * f * .52) * vv * vv, y = vv * (.6 - .16 * f) - f * .16 - .15 * f * f * pow(vv, 6) + .08 * (1 - f);
      const a = a0 + w * (.75 + .25 * vv), p = inclinar([cos(a) * r, y - .2, sin(a) * r], T);
      return [p[0], p[1] + sube, p[2], borde ? 1 : vv * .75 * (.35 + .65 * f)];
    };
    const tallo = bezier([0, .06, -.2], [.02, -.3, -.15], [-.16, -.7, 0], [.04, -1.25, 0]);
    const hoja = (t0, s, l) => () => { const p = tallo(t0), t = R(), eje = R() < .25, n = floor(R() * 8) / 8, w = eje ? 0 : (R() < .45 ? (R() < .5 ? -1 : 1) : R() * 2 - 1) * .15 * pow(sin(PI * pow(t, .8)), .8); return [p[0] + s * (l * t + .02), p[1] + .28 * t - .16 * t * t + w * .8 + n * .004, p[2] + .1 + w * .8 + .08 * sin(t * PI)]; };
    const espinas = [[.45, 1], [.55, -1], [.72, 1], [.86, -1]];
    return [
      [30, petalo, p => mix3(hex("#7a0628"), p[3] > .95 ? hex("#ff8fae") : ROJO, min(1, p[3] + .1)), 1, 0],
      [3.4, tubo(tallo, .026), VERDE, 1, 0],
      [3, hoja(.52, 1, .52), VERDE, 1, 0], [3, hoja(.66, -1, .5), VERDE, 1, 0],
      [.9, () => { const [t, s] = elegir(espinas), p = tallo(t), k = R(); return [p[0] + s * (.02 + k * .09), p[1] + .03 * k + gauss() * .03 * (1 - k), p[2] + gauss() * .02 * (1 - k)]; }, ORO, 1.1, 0],
      [.8, () => [gauss() * 1.2, gauss() * 1.25, gauss()], ROSA, 1.2, 8]
    ];
  };

  /* ----- 8. El futuro: un viaje en globo ----- */
  const globo = () => {
    const perfil = h => h > 0 ? .8 * sqrt(1 - h * h) : .8 * pow(max(0, 1 + h * .78), .62) * (1 - .1 * h * h), y0 = .5, G = 16;
    const punto = (h, a, e = 1) => { const r = perfil(h) * (1 - .035 * abs(sin(a * G / 2 + PI / 2))) * e; return [cos(a) * r, y0 + h * (h > 0 ? .72 : .95), sin(a) * r]; };
    const bruma = l => () => { const [x, y, z, r] = elegir(l), a = R() * TAU, c = R() * 2 - 1, s = sqrt(1 - c * c), q = r * (.75 + .25 * R()); return [x + cos(a) * s * q, y + max(-.02, c * .6) * q, z + sin(a) * s * q * .7]; };
    const persona = (x, h) => () => R() < .5 ? esfera(x, -.72 + h, 0, .036)() : [x + gauss() * .04, -.86 + R() * (.11 + h), gauss() * .04];
    return [
      [17, () => { const g = floor(R() * G), a = (g + R()) / G * TAU, p = punto(mezcla(-1, 1, R()), a); return [...p, g]; }, p => mix3([ROJO, ORO, hex("#ff7a4d"), BLANCO][p[3] % 4], VINO, max(0, .35 - (p[1] - .1) * .45)), 1, 2],
      [5, () => punto(R() * 2 - 1, floor(R() * G) / G * TAU, 1.012), ORO_CLARO, 1, 2],
      [1.4, () => punto([-.62, .0, .06][floor(R() * 3)], R() * TAU, 1.015), BLANCO, 1.1, 2],
      [1.6, () => { const k = floor(R() * 8) / 8 * TAU, t = R(); return [cos(k) * mezcla(.4, .15, t), mezcla(-.44, -.8, t), sin(k) * mezcla(.4, .15, t)]; }, ORO, .9, 2],
      [3, () => { const a = R() * TAU, t = floor(R() * 9) / 9; return [cos(a) * mezcla(.12, .16, t), -1.02 + t * .22, sin(a) * mezcla(.12, .16, t)]; }, CAFE, 1.1, 2],
      [.7, persona(-.05, .035), CELESTE, 1.1, 2], [.7, persona(.055, 0), ROSA, 1.1, 2],
      [.9, () => { const t = R(); return [gauss() * .05 * (1 - t), -.62 + t * .24, gauss() * .05 * (1 - t)]; }, ORO_CLARO, 1.5, 8],
      [5, bruma([[-.9, -.72, .2, .22], [-.7, -.68, .25, .27], [-1.13, -.75, .15, .16], [.86, -.38, -.35, .2], [1.05, -.42, -.3, .15], [.72, -1.02, .35, .22], [.92, -1.05, .3, .17]]), hex("#a9b4ff"), 1, 2],
      [.8, () => [gauss() * 1.4, gauss() * 1.4, -.5 + gauss()], BLANCO, 1.1, 8]
    ];
  };

  /* ----- 9. Todas las vidas posibles: una galaxia ----- */
  const galaxia = () => {
    const I = .92;
    const brazo = () => { const r = .1 + pow(R(), .75) * 1.2, b = floor(R() * 2) * PI, a = b + Math.log(r + .12) * 2.6 + gauss() * (.52 - r * .16); return [cos(a) * r, gauss() * .07 * (1.4 - r), sin(a) * r]; };
    const tono = p => { const r = sqrt(p[0] * p[0] + p[2] * p[2]); return r < .4 ? mix3(ORO_CLARO, DURAZNO, r / .4) : r < .8 ? mix3(DURAZNO, ROSA, (r - .4) / .4) : mix3(ROSA, AZUL, min(1, (r - .8) / .4)); };
    return [
      [24, brazo, tono, 1, 6],
      [6, () => { const r = abs(gauss()) * .34, a = R() * TAU; return [cos(a) * r, gauss() * .13 * (1 - r), sin(a) * r]; }, ORO_CLARO, 1, 6],
      [5, () => { const r = sqrt(R()) * 1.35, a = R() * TAU; return [cos(a) * r, gauss() * .05, sin(a) * r]; }, hex("#6a6cff"), .9, 6],
      [1.6, brazo, BLANCO, 1.9, 6],
      [1, () => esfera(0, 0, 0, 1.2 + R() * .5)(), BLANCO, 1, 8]
    ];
  };

  /* ----- Final: el árbol de Navidad ----- */
  const arbol = () => {
    const base = -.92, alto = 1.72, r = f => .78 * (1 - f);
    const rama = () => {
      const n = floor((1 - sqrt(R())) * 11), f = n / 11, m = 13 - floor(f * 6), a = (floor(R() * m) + (n % 2) * .5) / m * TAU + gauss() * .05, t = R(), l = r(f) * 1.04 + .05, w = gauss() * .1 * (1 - t * .75) * (1 - f * .6);
      return [cos(a) * l * t - sin(a) * w, base + .14 + f * (alto - .1) + .1 * (1 - t) - .07 * t * t + gauss() * .02, sin(a) * l * t + cos(a) * w];
    };
    const guirnalda = () => { const f = R(), a = f * TAU * 5.5, q = r(f) * 1.02 + .04; return [cos(a) * q, base + .16 + f * alto * .94 + gauss() * .006, sin(a) * q]; };
    const bolas = Array.from({ length: 46 }, (_, k) => { const f = pow(k / 46, 1.15) * .9, a = k * 2.4, q = r(f) * 1.04 + .04; return [cos(a) * q, base + .1 + f * alto, sin(a) * q, k]; });
    const estrella = () => { const a = R() * TAU, k = abs(((a / TAU * 5) % 1) * 2 - 1), q = mezcla(.075, .2, pow(k, 1.25)) * (R() < .5 ? 1 : sqrt(R())); return [sin(a) * q, base + alto + .24 + cos(a) * q, gauss() * .03]; };
    const regalos = [[-.62, .5, .26, .22, ROJO], [.6, .55, .3, .17, AZUL], [.2, .8, .2, .2, LILA], [-.24, .74, .24, .14, ORO]];
    return [
      [22, rama, p => mix3(VERDE_OSC, VERDE, min(1, sqrt(p[0] * p[0] + p[2] * p[2]) * 1.6)), 1, 0],
      [4.4, guirnalda, ORO_CLARO, 1.25, 8],
      [5, () => { const b = elegir(bolas), p = esfera(b[0], b[1], b[2], .038)(); return [...p, b[3]]; }, p => [ROJO, ORO, ROSA, CELESTE][p[3] % 4], 1.15, 0],
      [2.6, estrella, ORO_CLARO, 1.4, 8],
      [.7, tubo(t => [0, base - .12 + t * .22, 0], .07), CAFE, 1, 0],
      ...regalos.flatMap(([x, z, w, h, c]) => [[.7, aristas(x, base - .12 + h / 2, z, w, h, w), c, 1.1, 0], [.8, caras(x, base - .12 + h / 2, z, w, h, w), c, .9, 0], [.35, () => { const u = gauss() * .015, v = (R() - .5) * w; return R() < .5 ? [x + u, base - .12 + R() * h, z + w / 2 + .005] : [x + (R() < .5 ? u : v), base - .12 + h, z + (R() < .5 ? v : u)]; }, BLANCO, 1, 0]]),
      [2.4, () => [(R() * 2 - 1) * 1.6, R() * 2.8 - 1.2, (R() * 2 - 1) * 1.3], BLANCO, 1.3, 7]
    ];
  };

  /* ----- Los números ----- */
  const numero = n => {
    const c = document.createElement("canvas"); c.width = 460; c.height = 380;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.font = '600 400px "Bodoni Moda", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineWidth = 7; g.lineJoin = "round"; g.strokeText(n, 230, 335); g.fillText(n, 230, 335); // el trazo refuerza las líneas finas
    const d = g.getImageData(0, 0, 460, 380).data, lleno = (x, y) => x >= 0 && y >= 0 && x < 460 && y < 380 && d[(y * 460 + x) * 4 + 3] > 128, todo = [], borde = [];
    let y0 = 380, y1 = 0, x0 = 460, x1 = 0;
    for (let y = 0; y < 380; y++) for (let x = 0; x < 460; x++) if (lleno(x, y)) {
      y0 = min(y0, y); y1 = max(y1, y); x0 = min(x0, x); x1 = max(x1, x); todo.push([x, y]);
      if (!lleno(x + 1, y) || !lleno(x - 1, y) || !lleno(x, y + 1) || !lleno(x, y - 1)) borde.push([x, y]);
    }
    const e = 1.75 / (y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a3 = (l, z) => () => { const p = elegir(l); return [(p[0] + R() - mx) * e, (my - p[1] - R()) * e, z()]; };
    const tono = p => mix3(ROSA, ORO, max(0, min(1, p[1] * .55 + .5)));
    return [
      [9, a3(todo, () => .16), tono, 1, 0], [3, a3(todo, () => -.16), VINO, .9, 0],
      [6, a3(borde, () => (R() - .5) * .32), ROSA, 1, 0], [5, a3(borde, () => .165), ORO_CLARO, 1.15, 0],
      [2.4, () => { const a = R() * TAU, r = 1.12 + gauss() * .09; return inclinar([cos(a) * r, gauss() * .03, sin(a) * r], .32); }, ORO, 1.1, 6]
    ];
  };

  /* ----- La explicación: el calendario de nueve casillas ----- */
  const calendario = () => {
    const paso = .62, lado = .54, partes = [[5, aristas(0, 0, 0, 2.02, 2.02, .42), ORO, 1.1, 0], [2, caras(0, 0, -.02, 2.02, 2.02, .4), VINO, .8, 0]];
    const c = document.createElement("canvas"); c.width = c.height = 120; const g = c.getContext("2d", { willReadFrequently: true });
    g.font = '700 104px "Figtree", system-ui, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
    for (let n = 0; n < 9; n++) {
      g.clearRect(0, 0, 120, 120); g.fillText(n + 1, 60, 64);
      const d = g.getImageData(0, 0, 120, 120).data, px = []; for (let k = 0; k < 14400; k++) if (d[k * 4 + 3] > 128) px.push(k);
      const x = (n % 3 - 1) * paso, y = (1 - floor(n / 3)) * paso;
      partes.push([1.5, aristas(x, y, .22, lado, lado, .03), ROSA, 1.05, 0], [1.1, () => [x + (R() - .5) * lado, y + (R() - .5) * lado, .21], ROJO, .8, 0],
        [2.6, () => { const k = elegir(px); return [x + ((k % 120 + R()) / 120 - .5) * .5, y - ((floor(k / 120) + R()) / 120 - .5) * .5, .26]; }, ORO_CLARO, 1.05, 0]);
    }
    partes.push([.8, () => [gauss() * 1.6, gauss() * 1.4, gauss()], ORO_CLARO, 1.3, 8]);
    return partes;
  };

  /* ----- Frases escritas con estrellas: [texto, tamaño, "claro" u "oro"] ----- */
  const letrero = lineas => {
    const A = 1000, k = 2.24 / A, c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), partes = [];
    const fuente = t => 'italic 500 ' + t + 'px "Bodoni Moda", Georgia, serif';
    const medidas = lineas.map(([texto, tam]) => { g.font = fuente(100); return min(tam, 94000 / g.measureText(texto).width); });
    const altos = medidas.map(t => t * 1.12), total = altos.reduce((a, b) => a + b, 0);
    let y = total / 2;
    lineas.forEach(([texto, , tono], n) => {
      const t = medidas[n], H = Math.ceil(t * 1.6); c.width = A; c.height = H;
      g.font = fuente(t); g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = max(3, t * .012); g.lineJoin = "round"; g.strokeText(texto, A / 2, H / 2); g.fillText(texto, A / 2, H / 2);
      const d = g.getImageData(0, 0, A, H).data, px = []; for (let q = 0; q < A * H; q++) if (d[q * 4 + 3] > 110) px.push(q);
      const cy = y - altos[n] / 2, a = () => { const q = elegir(px); return [(q % A + R() - A / 2) * k, (cy - (floor(q / A) + R() - H / 2)) * k, gauss() * .012]; };
      const peso = sqrt(px.length) / 10, col = tono === "oro" ? ORO : hex("#ff9dbb");
      partes.push([peso * .8, a, col, .95, 0], [peso * .14, a, BLANCO, 1.5, 8]);
      y -= altos[n];
    });
    // destellos de cuatro puntas y cielo estrellado alrededor
    const alto = total * k / 2, brillos = Array.from({ length: 16 }, () => [(R() * 2 - 1) * 1.15, (R() < .5 ? 1 : -1) * (alto * .55 + R() * .75), (R() - .5) * .5, .04 + R() * R() * .11]);
    partes.push([4.5, () => { const [x, yy, z, r] = elegir(brillos), q = pow(R(), 2.2) * r * (R() < .5 ? -1 : 1), v = R() < .5; return [x + (v ? 0 : q) + gauss() * .003, yy + (v ? q * 1.5 : 0) + gauss() * .003, z]; }, BLANCO, 1.1, 8],
      [2.5, () => [gauss() * 1.9, gauss() * 2.4, gauss() * 1.2], CELESTE, 1.15, 8]);
    return partes;
  };
  const polvo = () => [[1, () => [gauss() * 2.6, gauss() * 3, gauss() * 1.6], hex("#8d86d8"), 1, 8]];

  const razones = [casa, kintsugi, ojo, alas, abrazo, tinto, rosa, globo, galaxia];

  /* Convierte las partes en un arreglo listo para la GPU: x y z tamaño · r g b movimiento */
  const ESCALA = { r1: [.93, 0], r3: [.86, .04], r4: [.76, 0], r5: [.98, .04], r9: [.9, 0], arbol: [.9, .12], calendario: [.93, 0] };
  function hornear(partes, N, [esc, sube] = [1, 0]) {
    const total = partes.reduce((s, p) => s + p[0], 0), out = new Float32Array(N * 8), orden = new Uint32Array(N);
    for (let i = 0; i < N; i++) orden[i] = i;
    for (let i = N - 1; i > 0; i--) { const j = floor(R() * (i + 1)), t = orden[i]; orden[i] = orden[j]; orden[j] = t; }
    let k = 0, acumulado = 0;
    for (const [peso, punto, color, tam, mov] of partes) {
      acumulado += peso;
      for (const fin = Math.round(acumulado / total * N); k < fin; k++) {
        const p = punto(), c = typeof color === "function" ? color(p) : color, o = orden[k] * 8, v = .7 + R() * .6;
        out[o] = p[0] * esc; out[o + 1] = p[1] * esc + sube; out[o + 2] = p[2] * esc; out[o + 3] = tam;
        out[o + 4] = c[0] * v; out[o + 5] = c[1] * v; out[o + 6] = c[2] * v; out[o + 7] = mov;
      }
    }
    return out;
  }
  return { crear: (nombre, N) => hornear(nombre === "caja" ? caja() : nombre === "polvo" ? polvo() : nombre === "dedicatoria" || nombre === "cierre" ? letrero(CONFIG[nombre]) : nombre === "calendario" ? calendario() : nombre === "arbol" ? arbol() : nombre[0] === "n" ? numero(+nombre.slice(1)) : razones[(+nombre.slice(1) - 1) % razones.length](), N, ESCALA[nombre]) };
})();
