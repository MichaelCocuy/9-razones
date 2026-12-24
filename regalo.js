/* El recorrido: portada → número → razón → … → invitación */
(() => {
  const CLAVE = "nueve-razones-abiertas", PREVIA = new URLSearchParams(location.search).has("preview"); // ?preview abre todo y no guarda avance
  const CALMA = matchMedia("(prefers-reduced-motion: reduce)").matches, TOTAL = CONFIG.razones.length, $ = id => document.getElementById(id);
  document.querySelectorAll("[data-nombre]").forEach(e => e.textContent = CONFIG.nombre);
  document.querySelectorAll("[data-de]").forEach(e => e.textContent = CONFIG.de);

  let abiertas = [];
  if (!PREVIA) try { const p = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(p)) abiertas = p.filter(n => Number.isInteger(n) && n >= 0 && n < TOTAL); } catch (e) {}
  const guardar = () => { if (!PREVIA) try { localStorage.setItem(CLAVE, JSON.stringify(abiertas)); } catch (e) {} };
  const disponible = i => PREVIA || i === 0 || abiertas.includes(i) || abiertas.includes(i - 1);
  const pendiente = () => { let i = 0; while (abiertas.includes(i)) i++; return i; };

  // Fondo y luz de cada escena
  const AMBIENTE = { portada: ["#2a0718", "#8f1d4a"], numero: ["#1f0a26", "#70264f"], final: ["#06211c", "#1b6b52"],
    razones: [["#2b1009", "#9a4a1e"], ["#2c0614", "#a3163f"], ["#241003", "#8a4a12"], ["#07182b", "#2a6fa3"], ["#130c33", "#5a3cb0"], ["#2a0d08", "#9c3a22"], ["#22050f", "#8c1238"], ["#0a1238", "#3c50b8"], ["#0b0726", "#55268c"]] };

  let escena = null;
  try { escena = crearEscena($("lienzo"), CALMA); } catch (e) { console.error(e); }
  if (!escena) { document.body.classList.add("sin-gl"); const nada = () => {}; escena = { empezar: nada, ambiente: nada, ir: nada, preparar: nada, juntar: nada, texto: nada, encuadrar: nada, dedo: nada, arrastrar: nada, ocupada: false }; }

  /* ----- Pantallas ----- */
  let actual = { tipo: "portada" };
  const encuadrar = () => {
    const capa = document.querySelector(".capa.activa"); if (!capa) return;
    const para = capa.querySelector(".para");
    escena.encuadrar(para ? para.getBoundingClientRect().bottom + 6 : 16, capa.querySelector(".abajo").getBoundingClientRect().top - 8);
  };
  const mostrar = id => { document.querySelectorAll(".capa").forEach(c => c.classList.toggle("activa", c.id === id)); encuadrar(); };
  addEventListener("resize", encuadrar);
  function luces() {
    const n = $("luces"); n.innerHTML = "";
    n.classList.toggle("visible", actual.tipo !== "portada"); $("sonido").classList.toggle("visible", actual.tipo !== "portada");
    CONFIG.razones.forEach((_, i) => {
      const b = document.createElement("button"), ya = abiertas.includes(i);
      b.type = "button"; b.textContent = i + 1; b.disabled = !disponible(i); b.className = ya ? "abierta" : "";
      b.setAttribute("aria-label", "Razón " + (i + 1) + (ya ? ", ya leída" : b.disabled ? ", todavía cerrada" : ", lista para abrir"));
      if (actual.i === i) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => { if (escena.ocupada || (actual.i === i && actual.tipo === "razon")) return; ya || PREVIA ? verRazon(i, false) : verNumero(i, false); });
      n.appendChild(b);
    });
  }
  function verNumero(i, estallar) {
    actual = { tipo: "numero", i };
    $("guia").textContent = i ? "Tu razón número " + (i + 1) + " te está esperando." : "Cada número es una casilla de tu calendario: aquí lees la razón y allá encuentras la sorpresa. Todas hoy o una por día, a tu ritmo.";
    $("abrir").setAttribute("aria-label", "Descubrir la razón " + (i + 1));
    escena.ambiente(...AMBIENTE.numero); escena.ir("n" + (i + 1), estallar); escena.texto(.85);
    mostrar("numero"); luces();
    setTimeout(() => escena.preparar("r" + (i + 1)), 2400);
  }
  const palabras = (texto, base) => texto.split(" ").map((p, k) => { const s = document.createElement("span"); s.className = "palabra"; s.style.setProperty("--i", k); s.textContent = p; return s; }).flatMap(s => [s, " "]);
  function pintarTexto(partes, base, cuantas) {
    const c = $("razon-texto"); c.replaceChildren(...partes);
    c.style.setProperty("--base", base + "s"); c.style.setProperty("--fin", base + cuantas * .085 + .7 + "s");
  }
  const crear = (etiqueta, clase, ...hijos) => { const e = document.createElement(etiqueta); e.className = clase; e.append(...hijos); return e; };
  function verRazon(i, estallar) {
    actual = { tipo: "razon", i };
    if (!abiertas.includes(i)) { abiertas.push(i); guardar(); }
    escena.ambiente(...AMBIENTE.razones[i % 9]); escena.ir("r" + (i + 1), estallar); escena.texto(1);
    const texto = CONFIG.razones[i], casilla = crear("p", "casilla", "Ahora abre la casilla "), n = document.createElement("strong"); n.textContent = i + 1; casilla.append(n, " de tu calendario.");
    const ultima = i === TOTAL - 1, partes = [crear("p", "te-amo palabra", "Te amo…"), crear("p", "razon", ...palabras(texto)), casilla];
    if (!ultima || CONFIG.final) {
      const b = crear("button", "sigue", ultima ? "Hay una última sorpresa" : "Ir a la razón " + (i + 2)); b.type = "button";
      b.addEventListener("click", () => { if (escena.ocupada) return; ultima ? verFinal() : abiertas.includes(i + 1) ? verRazon(i + 1, false) : verNumero(i + 1, false); });
      partes.push(b);
    }
    $("razon-texto").classList.toggle("larga", texto.length > 88);
    pintarTexto(partes, estallar ? 1.6 : 1, texto.split(" ").length);
    mostrar("razon"); luces();
    setTimeout(() => escena.preparar(ultima ? "arbol" : "n" + (i + 2)), 3200);
  }
  function verFinal() {
    actual = { tipo: "final" };
    const f = CONFIG.final;
    escena.ambiente(...AMBIENTE.final); escena.ir("arbol", true); escena.texto(1); Musica.estallido();
    $("razon-texto").classList.remove("larga");
    pintarTexto([crear("p", "te-amo palabra", f.antes), crear("p", "razon", ...palabras(f.invitacion)), crear("p", "firma", f.despedida, document.createElement("br"), CONFIG.de)], 2.4, f.invitacion.split(" ").length);
    mostrar("razon"); luces();
  }

  /* ----- Mantener presionado ----- */
  const DURA = 1.5; let carga = 0, pulsando = false, automatico = false, previo = 0;
  const espera = () => actual.tipo === "portada" || actual.tipo === "numero";
  function pulsar(auto) { if (!espera() || escena.ocupada || pulsando) return; pulsando = true; automatico = !!auto; document.body.classList.add("pulsando"); previo = performance.now(); requestAnimationFrame(cargar); }
  function soltar() { if (automatico) return; pulsando = false; }
  function cargar(ms) {
    const dt = Math.min(.1, Math.max(0, ms - previo) / 1000); previo = ms;
    carga = Math.max(0, Math.min(1, carga + (pulsando ? dt / DURA : -dt * 2.2)));
    document.body.style.setProperty("--avance", carga); escena.juntar(carga);
    if (carga >= 1) return completar();
    if (pulsando || carga > 0) requestAnimationFrame(cargar); 
    if (!pulsando) document.body.classList.remove("pulsando");
  }
  function completar() {
    pulsando = automatico = false; carga = 0; document.body.classList.remove("pulsando"); setTimeout(() => document.body.style.setProperty("--avance", 0), 500);
    if (navigator.vibrate) navigator.vibrate([18, 40, 60]);
    Musica.estallido();
    if (actual.tipo === "portada") { const i = pendiente(); i < TOTAL ? verNumero(i, true) : verRazon(TOTAL - 1, true); }
    else verRazon(actual.i, true);
  }

  /* ----- El dedo: girar la escultura y apartar la luz ----- */
  let ultimo = null;
  addEventListener("pointerdown", e => {
    Musica.despertar();
    if (e.button || e.target.closest("nav, #sonido, .sigue")) return;
    ultimo = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    escena.dedo(e.clientX, e.clientY, true); pulsar(false);
  });
  addEventListener("pointermove", e => {
    if (!ultimo || ultimo.id !== e.pointerId) return;
    escena.dedo(e.clientX, e.clientY, true);
    escena.arrastrar(e.clientX - ultimo.x, e.clientY - ultimo.y, Math.max(.008, (e.timeStamp - ultimo.t) / 1000));
    ultimo.x = e.clientX; ultimo.y = e.clientY; ultimo.t = e.timeStamp;
  });
  for (const f of ["pointerup", "pointercancel"]) addEventListener(f, e => { Musica.despertar(); if (ultimo && ultimo.id !== e.pointerId) return; ultimo = null; escena.dedo(e.clientX, e.clientY, false); soltar(); });
  addEventListener("blur", () => { ultimo = null; soltar(); });
  addEventListener("contextmenu", e => e.preventDefault());
  // Con teclado o lector de pantalla basta un toque
  document.querySelectorAll(".mantener").forEach(b => b.addEventListener("click", e => { if (e.detail === 0 || CALMA) { Musica.despertar(); pulsar(true); } }));
  $("sonido").addEventListener("click", () => $("sonido").setAttribute("aria-pressed", Musica.alternar()));

  // Los números se dibujan con la tipografía, así que primero debe cargar
  Promise.race([document.fonts.load('600 100px "Bodoni Moda"', "123456789"), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => {
    escena.texto(.5); mostrar("portada"); escena.empezar("caja", ...AMBIENTE.portada); luces();
    setTimeout(() => { const i = pendiente(); if (i < TOTAL) escena.preparar("n" + (i + 1)); }, 900);
  });
})();
