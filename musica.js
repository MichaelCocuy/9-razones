/* Cajita de música generada en vivo: sin archivos de audio. */
const Musica = (() => {
  let ac, salida, activa = true, turno, paso = 0;
  const ACORDES = [[0, 4, 7, 11, 14], [-3, 0, 4, 7, 12], [-7, -3, 0, 4, 9], [-5, -1, 2, 5, 9]], hz = n => 349.23 * Math.pow(2, n / 12);
  function nota(f, cuando, vol, dura) {
    const g = ac.createGain(); g.connect(salida);
    g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(vol, cuando + .006); g.gain.exponentialRampToValueAtTime(.0001, cuando + dura);
    for (const [m, v] of [[1, 1], [3.01, .16], [5.4, .05]]) { const o = ac.createOscillator(), k = ac.createGain(); o.frequency.value = f * m; k.gain.value = v; o.connect(k).connect(g); o.start(cuando); o.stop(cuando + dura); }
  }
  function colchon(ac0, cuando) {
    ac0.slice(0, 3).forEach(n => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = hz(n - 12);
      g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(.045, cuando + 2); g.gain.linearRampToValueAtTime(0, cuando + 6.4);
      o.connect(g).connect(salida); o.start(cuando); o.stop(cuando + 6.5);
    });
  }
  function compas() {
    if (!ac || ac.state !== "running") return;
    const acorde = ACORDES[paso++ % 4], t = ac.currentTime + .05;
    colchon(acorde, t);
    [0, 2, 4, 1, 3, 2, 4, 3].forEach((k, i) => { if (i === 0 || Math.random() < .72) nota(hz(acorde[k] + (Math.random() < .25 ? 12 : 0)), t + i * .6 + Math.random() * .02, .055 + (i ? 0 : .03), 2.6); });
  }
  return {
    // Los navegadores solo dejan sonar después de un toque
    despertar() {
      try {
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          salida = ac.createGain(); salida.gain.value = activa ? 1 : 0;
          const eco = ac.createDelay(1), vuelve = ac.createGain(), tono = ac.createBiquadFilter(); eco.delayTime.value = .43; vuelve.gain.value = .38; tono.type = "lowpass"; tono.frequency.value = 2400;
          salida.connect(ac.destination); salida.connect(eco); eco.connect(tono).connect(vuelve).connect(eco); vuelve.connect(ac.destination);
        }
        if (ac.state !== "running") ac.resume();
        if (!turno) { turno = setInterval(compas, 4800); setTimeout(compas, 250); }
      } catch (e) {}
    },
    alternar() { activa = !activa; if (ac) salida.gain.setTargetAtTime(activa ? 1 : 0, ac.currentTime, .15); return activa; },
    estallido() { if (ac && ac.state === "running") [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => nota(hz(n), ac.currentTime + i * .07, .075, 3)); },
    pausa(si) { if (ac) si ? ac.suspend() : ac.resume(); }
  };
})();
document.addEventListener("visibilitychange", () => Musica.pausa(document.hidden));
