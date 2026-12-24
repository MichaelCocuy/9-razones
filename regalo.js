/* El recorrido: portada → número → razón → … → invitación */
(() => {
  const CLAVE = "nueve-razones-abiertas", PREVIA = new URLSearchParams(location.search).has("preview"); // ?preview abre todo y no guarda avance
  const CALMA = matchMedia("(prefers-reduced-motion: reduce)").matches, TOTAL = CONFIG.razones.length, $ = id => document.getElementById(id);
  const decir = lineas => lineas.map(l => l[0]).join(" ");
  $("para").textContent = decir(CONFIG.dedicatoria);

  let abiertas = [];
  if (!PREVIA) try { const p = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(p)) abiertas = p.filter(n => Number.isInteger(n) && n >= 0 && n < TOTAL); } catch (e) {}
  const guardar = () => { if (!PREVIA) try { localStorage.setItem(CLAVE, JSON.stringify(abiertas)); } catch (e) {} };
  const disponible = i => PREVIA || i === 0 || abiertas.includes(i) || abiertas.includes(i - 1);

  // Fondo y luz de cada escena
  const AMBIENTE = { estrellas: ["#0a0826", "#2d2470"], portada: ["#2a0718", "#8f1d4a"], numero: ["#1f0a26", "#70264f"], final: ["#06211c", "#1b6b52"],
    razones: [["#2b1009", "#9a4a1e"], ["#2c0614", "#a3163f"], ["#241003", "#8a4a12"], ["#07182b", "#2a6fa3"], ["#130c33", "#5a3cb0"], ["#2a0d08", "#9c3a22"], ["#22050f", "#8c1238"], ["#0a1238", "#3c50b8"], ["#0b0726", "#55268c"]] };

  let escena = null;
  try { escena = crearEscena($("lienzo"), CALMA); } catch (e) { console.error(e); }
  if (!escena) { document.body.classList.add("sin-gl"); const nada = () => {}; escena = { empezar: nada, ambiente: nada, ir: nada, preparar: nada, juntar: nada, texto: nada, quieta: nada, encuadrar: nada, dedo: nada, arrastrar: nada, ocupada: false }; }

  /* ----- Pantallas ----- */
  let actual = { tipo: "dedicatoria" };
  const encuadrar = () => {
    const capa = document.querySelector(".capa.activa"); if (!capa) return;
    escena.quieta(capa.id === "estrellas");
    if (capa.id === "estrellas") return escena.encuadrar(innerHeight * .06, innerHeight * .88);
    const para = capa.querySelector(".para");
    escena.encuadrar(para ? para.getBoundingClientRect().bottom + 6 : 16, capa.querySelector(".abajo").getBoundingClientRect().top - 8);
  };
  const mostrar = id => { document.querySelectorAll(".capa").forEach(c => c.classList.toggle("activa", c.id === id)); encuadrar(); };
  addEventListener("resize", encuadrar);
  function luces() {
    const n = $("luces"); n.innerHTML = "";
    n.classList.toggle("visible", !["dedicatoria", "portada", "explicacion"].includes(actual.tipo)); $("sonido").classList.toggle("visible", !["dedicatoria", "portada"].includes(actual.tipo));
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
    $("guia").textContent = "Tu razón número " + (i + 1) + " te está esperando.";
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
      b.addEventListener("click", () => { if (escena.ocupada) return; ultima ? verFinal() : verNumero(i + 1, false); });
      partes.push(b);
    }
    $("razon-texto").classList.remove("explica"); $("razon-texto").classList.toggle("larga", texto.length > 88);
    pintarTexto(partes, estallar ? 1.6 : 1, texto.split(" ").length);
    mostrar("razon"); luces();
    setTimeout(() => escena.preparar(ultima ? "arbol" : "n" + (i + 2)), 3200);
  }
  /* Pantalla propia: solo avanza con su botón, que aparece cuando ya se pudo leer */
  function explicar() {
    actual = { tipo: "explicacion" };
    escena.ambiente(...AMBIENTE.portada); escena.ir("calendario", true); escena.texto(1);
    const titulo = "Este no es cualquier calendario de adviento.", idea = "Los demás se abren por días. Este se abre por cada una de las razones por las que te amo.";
    const b = crear("button", "sigue", "Empezar por la razón 1"); b.type = "button";
    const desde = performance.now();
    b.addEventListener("click", () => { if (!escena.ocupada && (CALMA || performance.now() - desde > 4500)) verNumero(0, false); });
    $("razon-texto").classList.remove("larga"); $("razon-texto").classList.add("explica");
    const p = crear("p", "razon", ...palabras(idea)); p.querySelectorAll(".palabra").forEach((s, k) => s.style.setProperty("--i", k + 14));
    pintarTexto([crear("p", "titular", ...palabras(titulo)), p, crear("p", "casilla", "Lee aquí cada razón y después abre la casilla con su mismo número."), b], 1.2, 34);
    mostrar("razon"); luces();
    setTimeout(() => escena.preparar("n1"), 3200);
  }
  function verFinal() {
    actual = { tipo: "final" };
    const f = CONFIG.final;
    const b = crear("button", "sigue", "Una cosita más"); b.type = "button";
    b.addEventListener("click", () => { if (!escena.ocupada) verCierre(); });
    escena.ambiente(...AMBIENTE.final); escena.ir("arbol", true); escena.texto(1); Musica.estallido();
    $("razon-texto").classList.remove("larga");
    pintarTexto([crear("p", "te-amo palabra", f.antes), crear("p", "razon", ...palabras(f.invitacion)), b], 2.4, f.invitacion.split(" ").length);
    mostrar("razon"); luces();
  }

  /* ----- Frases con estrellas: así empieza y así termina ----- */
  let turno;
  function verDedicatoria() {
    actual = { tipo: "dedicatoria" };
    $("frase").textContent = decir(CONFIG.dedicatoria); mostrar("estrellas");
    escena.empezar("polvo", ...AMBIENTE.estrellas); escena.ir("dedicatoria", false); luces();
    setTimeout(() => escena.preparar("caja"), 2600);
    turno = setTimeout(verPortada, 7500);
  }
  function verPortada() {
    if (actual.tipo !== "dedicatoria") return;
    clearTimeout(turno); actual = { tipo: "portada" };
    escena.texto(.5); escena.ambiente(...AMBIENTE.portada); escena.ir("caja", false); mostrar("portada"); luces();
    setTimeout(() => escena.preparar("calendario"), 2600);
  }
  function verCierre() {
    actual = { tipo: "cierre" };
    $("frase").textContent = decir(CONFIG.cierre);
    escena.texto(0); escena.ambiente(...AMBIENTE.estrellas); escena.ir("cierre", true); Musica.estallido();
    mostrar("estrellas"); luces();
  }

  /* ----- Mantener presionado ----- */
  const DURA = 1.5; let carga = 0, pulsando = false, automatico = false, previo = 0;
  const espera = () => actual.tipo === "portada" || actual.tipo === "numero";
  function pulsar(auto) { if (!espera() || pulsando) return; pulsando = true; automatico = !!auto; document.body.classList.add("pulsando"); previo = performance.now(); requestAnimationFrame(cargar); }
  function soltar() { if (automatico) return; pulsando = false; }
  function cargar(ms) {
    const dt = escena.ocupada ? 0 : Math.min(.1, Math.max(0, ms - previo) / 1000); previo = ms; // si la figura aún se está armando, espera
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
    if (actual.tipo === "portada") explicar(); // siempre se explica y se empieza por la razón 1
    else verRazon(actual.i, true);
  }

  /* ----- El dedo: girar la escultura y apartar la luz ----- */
  let ultimo = null;
  addEventListener("pointerdown", e => {
    Musica.despertar();
    if (e.button || e.target.closest("nav, #sonido, .sigue")) return;
    if (actual.tipo === "dedicatoria" && !escena.ocupada) verPortada(); // un toque adelanta la dedicatoria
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
  Promise.race([Promise.all([document.fonts.load('600 100px "Bodoni Moda"', "123456789"), document.fonts.load('italic 500 100px "Bodoni Moda"', "abc"), document.fonts.load('700 100px "Figtree"', "123456789")]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => {
    verDedicatoria();
  });
})();
